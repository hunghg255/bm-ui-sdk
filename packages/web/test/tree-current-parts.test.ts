// @vitest-environment jsdom
import { beforeAll, expect, test } from "vitest"
import { defineTreeElements } from "../src/tree"

const wait = () => new Promise((resolve) => setTimeout(resolve, 10))

beforeAll(() => {
  ;(
    Element.prototype as { getAnimations?: () => Animation[] }
  ).getAnimations ??= () => []
  defineTreeElements()
})

test("a current item written as elements in a collapsed branch expands its ancestors", async () => {
  document.body.innerHTML = `
    <ui-tree aria-label="Files" mode="none" current="leaf">
      <ui-tree-item value="root">
        <ui-tree-item-label>root</ui-tree-item-label>
        <ui-tree-group>
          <ui-tree-item value="folder">
            <ui-tree-item-label>folder</ui-tree-item-label>
            <ui-tree-group>
              <ui-tree-item value="leaf">
                <ui-tree-item-label>leaf</ui-tree-item-label>
              </ui-tree-item>
            </ui-tree-group>
          </ui-tree-item>
        </ui-tree-group>
      </ui-tree-item>
    </ui-tree>`
  await wait()
  const items = [...document.querySelectorAll("ui-tree-item")]
  expect(items.map((item) => item.getAttribute("aria-expanded"))).toEqual([
    "true",
    "true",
    null,
  ])
  expect(items[2].getAttribute("aria-current")).toBe("page")
})
