// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { select } from "../src/components/select/select"
import { mount } from "../src/testing/mount"

const unmounts: (() => void)[] = []
afterEach(() => {
  unmounts.splice(0).forEach((unmount) => unmount())
  document.body.replaceChildren()
})

test('an "auto" popup opens as its default where the window has no matchMedia', async () => {
  expect(typeof window.matchMedia).toBe("undefined")
  const root = mount(
    select,
    { presentation: "auto" },
    `<root><trigger aria-label="Status"><value /></trigger><content><item value="todo">Todo</item></content></root>`
  )
  unmounts.push(root.unmount)
  await root.click(root.part("trigger")!)
  expect(root.state.open).toBe(true)
  expect(root.part("content")!.getAttribute("data-presentation")).toBe(
    "popover"
  )
})
