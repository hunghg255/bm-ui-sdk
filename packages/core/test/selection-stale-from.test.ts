import { expect, test } from "vitest"
import { createStore } from "../src/foundation/kernel/store"
import { createSelection } from "../src/foundation/selection/selection-model"

test("a range with no anchor and a `from` that left the list starts at the item pressed", () => {
  const store = createStore({ value: [] as string[] }, [])
  let order = ["a", "b", "c"]
  const selection = createSelection(
    { store, options: () => ({}), onDestroy: () => {} },
    {
      key: "value",
      set: (value) => (store.set({ value }), true),
      order: () => order,
      multiple: () => true,
    }
  )
  // "a", the item focus was on, left the list.
  order = ["b", "c"]
  selection.extend("c", { reason: "item-press", from: "a" })
  expect(store.get().value).toEqual(["c"])
  expect(selection.anchor()).toBe("c")
})
