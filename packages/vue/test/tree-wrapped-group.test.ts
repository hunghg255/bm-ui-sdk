// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { createApp, defineComponent, h, nextTick, ref, type App } from "vue"
import { Tree, TreeGroup, TreeItem, TreeItemLabel } from "../src/tree"

Element.prototype.getAnimations ??= () => []

let app: App | undefined
afterEach(() => {
  app?.unmount()
  app = undefined
  document.body.replaceChildren()
})

const StyledGroup = defineComponent({
  setup(_, { slots }) {
    return () => h(TreeGroup, { class: "styled-group" }, slots)
  },
})

async function mount(expanded: string[]) {
  const show = ref(true)
  app = createApp(() =>
    h(Tree, { "aria-label": "Files", defaultExpanded: expanded }, () =>
      h(TreeItem, { value: "src" }, () => [
        h(TreeItemLabel, null, () => "src"),
        show.value &&
          h(StyledGroup, null, () =>
            h(TreeItem, { value: "index" }, () =>
              h(TreeItemLabel, null, () => "index.ts")
            )
          ),
      ])
    )
  )
  app.mount(document.body.appendChild(document.createElement("div")))
  await nextTick()
  await nextTick()
  return { item: document.querySelector('[role="treeitem"]')!, show }
}

test("a group inside a component of your own makes its item a branch", async () => {
  const { item } = await mount(["src"])
  expect(item.getAttribute("aria-expanded")).toBe("true")
})

test("a collapsed wrapped group makes its item a collapsed branch", async () => {
  const { item } = await mount([])
  expect(item.getAttribute("aria-expanded")).toBe("false")
  expect(document.querySelectorAll('[role="treeitem"]')).toHaveLength(1)
})

test("an item whose wrapped group goes away is a leaf again", async () => {
  const { show } = await mount(["src"])
  show.value = false
  await nextTick()
  await nextTick()
  const item = document.querySelector('[role="treeitem"]')!
  expect(item.hasAttribute("aria-expanded")).toBe(false)
})
