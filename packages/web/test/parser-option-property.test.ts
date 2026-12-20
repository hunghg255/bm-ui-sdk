// @vitest-environment jsdom
import { definePrimitive } from "@ui-sdk/core"
import { expect, test } from "vitest"
import { createParts } from "../src/define-element"

type Item = { label: string }

const json = (attribute: string | null) =>
  attribute ? JSON.parse(attribute) : undefined

const list = definePrimitive({
  name: "parsed-list",
  options: { items: json },
  state: (options: { items?: Item[] }) => ({ items: options.items ?? [] }),
  sync: (options) => ({ items: options.items ?? [] }),
  api: () => ({}),
  slots: (slot) => ({
    root: slot({
      attrs: (state) => ({
        "data-labels": state.items.map((item) => item.label).join(" "),
      }),
    }),
  }),
})

createParts(list, { root: "test-parsed-list" })

const mount = () => {
  const el = document.createElement("test-parsed-list") as HTMLElement & {
    items?: Item[]
  }
  document.body.append(el)
  return el
}

const wait = () => new Promise((resolve) => setTimeout(resolve))

test("an option with a parser keeps the value set as its property", async () => {
  const el = mount()
  const items = [{ label: "a" }, { label: "b" }]
  el.items = items
  await wait()
  expect(el.items).toBe(items)
  expect(el.getAttribute("data-labels")).toBe("a b")
})

test("an option with a parser still reads its attribute", async () => {
  const el = mount()
  el.setAttribute("items", JSON.stringify([{ label: "c" }]))
  await wait()
  expect(el.items).toEqual([{ label: "c" }])
  expect(el.getAttribute("data-labels")).toBe("c")
})
