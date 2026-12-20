// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import { createAgent } from "../src/agent"
import { AlertDialog, AlertDialogTrigger } from "../src/alert-dialog"
import { Collapsible, CollapsibleTrigger } from "../src/collapsible"
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxTrigger,
} from "../src/combobox"
import { Dialog, DialogTrigger } from "../src/dialog"
import { Drawer, DrawerTrigger } from "../src/drawer"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "../src/hover-card"
import {
  Menu,
  MenuContent,
  MenuContextTrigger,
  MenuItem,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "../src/menu"
import { Popover, PopoverTrigger } from "../src/popover"
import { Tooltip, TooltipContent, TooltipTrigger } from "../src/tooltip"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
Element.prototype.scrollIntoView ??= () => {}

let root: Root | undefined
afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

const agent = createAgent()

async function render(view: React.ReactNode) {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () => root!.render(view))
}

async function step(ref: string, action: string, args: unknown[] = []) {
  let ok: boolean | undefined
  await React.act(async () => {
    ok = (await agent.act({ steps: [{ ref, action, args }] })).ok
  })
  return ok
}

const opened: boolean[] = []
const onOpenChange = (open: boolean) => opened.push(open)

test.each([
  ["a Popover", Popover, PopoverTrigger],
  ["a Dialog", Dialog, DialogTrigger],
  ["a Drawer", Drawer, DrawerTrigger],
  ["an AlertDialog", AlertDialog, AlertDialogTrigger],
  ["a Collapsible", Collapsible, CollapsibleTrigger],
  ["a Menu", Menu, MenuTrigger],
] as const)(
  "%s stays closed while its only trigger is disabled",
  async (_, Root, Trigger) => {
    opened.length = 0
    const R = Root as React.FC<
      React.PropsWithChildren<{ onOpenChange: (open: boolean) => void }>
    >
    const T = Trigger as React.FC<
      React.PropsWithChildren<{ disabled: boolean }>
    >
    await render(
      <R onOpenChange={onOpenChange}>
        <T disabled>Settings</T>
      </R>
    )
    expect(await step("Settings", "setOpen", [true])).toBe(false)
    expect(await step("Settings", "open")).toBe(false)
    expect(opened).toEqual([])
  }
)

test("a menu stays closed while its context area is disabled", async () => {
  opened.length = 0
  await render(
    <Menu onOpenChange={onOpenChange}>
      <MenuContextTrigger disabled aria-label="Files">
        Files
      </MenuContextTrigger>
      <MenuContent>
        <MenuItem>Delete</MenuItem>
      </MenuContent>
    </Menu>
  )
  const menu = agent.snapshot().find((entry) => entry.component === "menu")!
  expect(await step(menu.ref, "setOpen", [true])).toBe(false)
  expect(await step(menu.ref, "press", ["Delete"])).toBe(false)
  expect(opened).toEqual([])
})

test("a submenu stays closed while its trigger is disabled", async () => {
  opened.length = 0
  await render(
    <Menu>
      <MenuTrigger>File</MenuTrigger>
      <MenuContent>
        <MenuSub onOpenChange={onOpenChange}>
          <MenuSubTrigger disabled>More</MenuSubTrigger>
          <MenuSubContent>
            <MenuItem>Delete</MenuItem>
          </MenuSubContent>
        </MenuSub>
      </MenuContent>
    </Menu>
  )
  expect(await step("File", "setOpen", [true])).toBe(true)
  expect(await step("More", "setOpen", [true])).toBe(false)
  expect(opened).toEqual([])
})

test.each([
  [
    "HoverCard",
    <HoverCard disabled onOpenChange={onOpenChange}>
      <HoverCardTrigger href="#ada">Ada</HoverCardTrigger>
      <HoverCardContent>Profile</HoverCardContent>
    </HoverCard>,
    "Ada",
  ],
  [
    "Tooltip",
    <Tooltip disabled onOpenChange={onOpenChange}>
      <TooltipTrigger aria-label="Save">S</TooltipTrigger>
      <TooltipContent>Save</TooltipContent>
    </Tooltip>,
    "Save",
  ],
] as const)("a disabled %s stays closed", async (_, view, ref) => {
  opened.length = 0
  await render(view)
  expect(await step(ref, "setOpen", [true])).toBe(false)
  expect(opened).toEqual([])
})

test("a popover beside a disabled trigger still opens from its enabled one", async () => {
  await render(
    <Popover>
      <PopoverTrigger disabled>Locked</PopoverTrigger>
      <PopoverTrigger>Settings</PopoverTrigger>
    </Popover>
  )
  const popover = agent
    .snapshot()
    .find((entry) => entry.component === "popover")!
  expect(await step(popover.ref, "setOpen", [true])).toBe(true)
})

test("a combobox with a disabled trigger still opens from its input", async () => {
  await render(
    <Combobox items={["Apple", "Pear"]}>
      <ComboboxInput aria-label="Fruit" />
      <ComboboxTrigger disabled aria-label="Show fruit" />
      <ComboboxContent />
    </Combobox>
  )
  const combobox = agent
    .snapshot()
    .find((entry) => entry.component === "combobox")!
  expect(combobox.disabled).toBeUndefined()
  expect(await step(combobox.ref, "setOpen", [true])).toBe(true)
})
