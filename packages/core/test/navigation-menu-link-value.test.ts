// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { navigationMenu } from "../src/components/navigation-menu/navigation-menu"
import { createAgent } from "../src/page/agent/agent"
import { mount } from "../src/testing/mount"

const markup = `<root aria-label="Main"><list>
  <item value="products"><trigger>Products</trigger><content><link href="#billing">Billing</link></content></item>
  <item value="pricing"><link href="#pricing">Pricing</link></item>
</list><viewport></viewport></root>`

const mounts: { unmount: () => void }[] = []
afterEach(() => mounts.splice(0).forEach((mounted) => mounted.unmount()))

function render() {
  const view = mount(navigationMenu, {}, markup)
  mounts.push(view)
  return view
}

test.each(["pricing", "careers", 3])(
  "setValue with %j opens nothing and returns false",
  (value) => {
    const view = render()
    expect(view.api.setValue(value as string)).toBe(false)
    expect(view.api.isOpen()).toBe(false)
    expect(view.api.getValue()).toBeNull()
  }
)

test.each(["pricing", "careers", 3])(
  "an agent's setValue with %j fails and opens nothing",
  async (value) => {
    const view = render()
    const outcome = await createAgent().act({
      steps: [{ ref: "Main", action: "setValue", args: [value] }],
    })
    expect(outcome.ok).toBe(false)
    expect(view.api.getValue()).toBeNull()
  }
)

test("an agent's query lists only the items that open a panel", async () => {
  render()
  const [menu] = (await createAgent().query({ within: "Main" })) as {
    items: { value: string }[]
  }[]
  expect(menu.items.map((item) => item.value)).toEqual(["products"])
})

test("an agent still opens an item with a panel", async () => {
  const view = render()
  const outcome = await createAgent().act({
    steps: [{ ref: "Main", action: "setValue", args: ["products"] }],
  })
  expect(outcome.ok).toBe(true)
  expect(view.api.getValue()).toBe("products")
})

test("an agent's press on a top-level link no longer opens its item", async () => {
  const view = render()
  const outcome = await createAgent().act({
    steps: [{ ref: "Pricing", action: "press" }],
  })
  expect(outcome.ok).toBe(false)
  expect(view.api.getValue()).toBeNull()
})

test("setValue opens nothing in a menu of links only", () => {
  const view = mount(
    navigationMenu,
    {},
    `<root aria-label="Main"><list><item value="pricing"><link href="#pricing">Pricing</link></item></list></root>`
  )
  mounts.push(view)
  expect(view.api.setValue("pricing")).toBe(false)
  expect(view.api.isOpen()).toBe(false)
})
