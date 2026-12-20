// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../src/menu"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
Element.prototype.getAnimations ??= () => []
Element.prototype.scrollIntoView ??= () => {}
HTMLElement.prototype.showPopover ??= function () {}
HTMLElement.prototype.hidePopover ??= function () {}

let root: Root | undefined

afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

test("a hint without mod shows the Mac keys on a Mac", async () => {
  Object.defineProperty(navigator, "platform", {
    value: "MacIntel",
    configurable: true,
  })
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () =>
    root!.render(
      <Menu defaultOpen>
        <MenuTrigger>Actions</MenuTrigger>
        <MenuContent>
          <MenuItem value="delete" shortcut="Backspace">
            Delete
          </MenuItem>
        </MenuContent>
      </Menu>
    )
  )
  await React.act(() => new Promise((resolve) => setTimeout(resolve, 20)))
  expect(document.querySelector('[role="menuitem"]')!.textContent).toContain(
    "⌫"
  )
})
