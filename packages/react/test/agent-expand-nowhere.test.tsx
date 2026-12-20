// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import { createAgent } from "../src/agent"
import { Resizable, ResizableHandle, ResizablePanel } from "../src/resizable"
import {
  createTreeController,
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemLabel,
} from "../src/tree"
import { createWaterfallController, Waterfall } from "../src/waterfall"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
Element.prototype.getAnimations ??= () => []

let root: Root | undefined
afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

async function render(element: () => React.ReactNode) {
  files = createTreeController()
  trace = createWaterfallController()
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () => root!.render(element()))
}

let files = createTreeController()
const tree = () => (
  <Tree aria-label="Files" controller={files}>
    <TreeItem value="src">
      <TreeItemLabel>Source</TreeItemLabel>
      <TreeGroup>
        <TreeItem value="page">
          <TreeItemLabel>Page</TreeItemLabel>
        </TreeItem>
      </TreeGroup>
    </TreeItem>
    <TreeItem value="readme">
      <TreeItemLabel>Readme</TreeItemLabel>
    </TreeItem>
  </Tree>
)
let trace = createWaterfallController()
const waterfall = () => (
  <Waterfall
    aria-label="Files"
    controller={trace}
    items={[
      {
        value: "src",
        label: "Source",
        start: 0,
        duration: 900,
        children: [{ value: "page", label: "Page", start: 0, duration: 240 }],
      },
    ]}
  />
)
const panels = () => (
  <Resizable aria-label="Files">
    <ResizablePanel defaultSize={30} minSize={20} collapsible>
      Files
    </ResizablePanel>
    <ResizableHandle aria-label="Resize files" />
    <ResizablePanel>Editor</ResizablePanel>
  </Resizable>
)

const run = (action: string, value: unknown) =>
  createAgent().act({ steps: [{ ref: "Files", action, args: [value] }] })

test.each([
  ["tree", "expand", "Source", tree],
  ["waterfall", "expand", "Source", waterfall],
  ["resizable", "collapse", 0, panels],
] as const)("%s %s %j passes", async (_, action, value, element) => {
  await render(element)
  expect((await run(action, value)).ok).toBe(true)
})

test.each([
  ["tree", "expand", "readme", tree],
  ["tree", "expand", ["src"], tree],
  ["waterfall", "expand", "page", waterfall],
  ["waterfall", "expand", ["src"], waterfall],
  ["resizable", "collapse", 1, panels],
  ["resizable", "collapse", 5, panels],
  ["resizable", "expand", 5, panels],
  ["resizable", "expand", "nope", panels],
] as const)("%s %s %j fails", async (kind, action, value, element) => {
  await render(element)
  expect((await run(action, value)).ok).toBe(false)
  if (kind === "tree") {
    expect(files.getExpanded()).toEqual([])
  }
  if (kind === "waterfall") {
    expect(trace.getExpanded()).toEqual([])
  }
})

test.each([
  ["tree", "collapse", "Source", tree],
  ["resizable", "expand", 0, panels],
] as const)(
  "%s %s %j where it already is passes",
  async (_, action, value, element) => {
    await render(element)
    expect((await run(action, value)).ok).toBe(true)
  }
)
