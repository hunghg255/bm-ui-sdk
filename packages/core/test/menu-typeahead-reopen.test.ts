// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { menu } from "../src/components/menu/menu"
import { mount } from "../src/testing/mount"

const unmounts: (() => void)[] = []
afterEach(() => {
  unmounts.splice(0).forEach((unmount) => unmount())
  document.body.replaceChildren()
})

const highlighted = () =>
  document.querySelector("[data-highlighted]")?.textContent

test("typing in a reopened menu starts a new search", async () => {
  const root = mount(
    menu,
    {},
    `<div><trigger>Add</trigger><content><item value="squat">Goblet squat</item><item value="row">Supported row</item><item value="curl">Hammer curl</item></content></div>`
  )
  unmounts.push(root.unmount)
  await root.click(root.part("trigger")!)
  await root.keys("g")
  expect(highlighted()).toBe("Goblet squat")
  await root.keys("Escape")
  await root.click(root.part("trigger")!)
  await root.keys("h")
  expect(highlighted()).toBe("Hammer curl")
})
