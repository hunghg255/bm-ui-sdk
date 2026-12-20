// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import { Tree, TreeGroup, TreeItem, TreeItemLabel } from "../src/tree"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
Element.prototype.getAnimations ??= () => []

let root: Root | undefined
afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

async function render(props: React.ComponentProps<typeof Tree>) {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () =>
    root!.render(
      <Tree aria-label="Files" mode="none" {...props}>
        <TreeItem value="root">
          <TreeItemLabel>root</TreeItemLabel>
          <TreeGroup>
            <TreeItem value="folder">
              <TreeItemLabel>folder</TreeItemLabel>
              <TreeGroup>
                <TreeItem value="leaf">
                  <TreeItemLabel>leaf</TreeItemLabel>
                </TreeItem>
              </TreeGroup>
            </TreeItem>
          </TreeGroup>
        </TreeItem>
      </Tree>
    )
  )
  await React.act(async () => {})
}

test("a current item that renders inside a collapsed branch expands its ancestors", async () => {
  await render({ current: "leaf", keepMounted: true })
  const items = [...document.querySelectorAll('[role="treeitem"]')]
  expect(items.map((item) => item.getAttribute("aria-expanded"))).toEqual([
    "true",
    "true",
    null,
  ])
  expect(items[2].getAttribute("aria-current")).toBe("page")
})

test("a current item with its ancestors in defaultExpanded shows", async () => {
  await render({ current: "leaf", defaultExpanded: ["root", "folder"] })
  const leaf = [...document.querySelectorAll('[role="treeitem"]')][2]
  expect(leaf.getAttribute("aria-current")).toBe("page")
  expect(
    document.querySelectorAll('[role="treeitem"][aria-expanded="true"]')
  ).toHaveLength(2)
})
