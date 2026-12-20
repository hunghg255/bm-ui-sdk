// @vitest-environment jsdom
// Guards the data-list fast paths: the cached count, the on-demand key
// lookup, and the live `disabled` of class-based entries.
import { expect, test } from "vitest"
import { createStore } from "../src/foundation/kernel/store"
import { createFilteredListbox, itemKey } from "../src/foundation/lists/listbox"

type Item = { value: string; label: string; disabled?: boolean }

function engine(initial: Item[]) {
  let items: Item[] = initial
  let query = ""
  const listbox = createFilteredListbox({
    store: createStore({ highlighted: null as string | null }, []),
    focus: "virtual",
    items: () => items,
    toKey: (value) => itemKey(value),
    filter: () => "contains",
    query: () => query,
    loop: () => false,
    active: () => true,
  })
  return {
    listbox,
    setItems: (next: Item[]) => void (items = next),
    setQuery: (next: string) => void (query = next),
  }
}

const many = (n: number, prefix = "item") =>
  Array.from({ length: n }, (_, i) => ({
    value: `${prefix}-${i}`,
    label: `${prefix} ${i}`,
  }))

test("count follows the query and new data, reading the cached list in between", () => {
  const { listbox, setItems, setQuery } = engine(many(100))
  const truth = () => listbox.entries().filter((entry) => !entry.pinned).length
  expect(listbox.count()).toBe(100)
  expect(listbox.count()).toBe(100)
  setQuery("item 4")
  const filtered = truth()
  expect(filtered).toBeGreaterThan(0)
  expect(filtered).toBeLessThan(100)
  expect(listbox.count()).toBe(filtered)
  setQuery("")
  expect(listbox.count()).toBe(100)
  setItems(many(5))
  expect(listbox.count()).toBe(5)
  setQuery("nothing matches this")
  expect(listbox.count()).toBe(0)
})

test("lookups by key answer the same before and after the key map is built", () => {
  const items = [...many(50), { value: "item-7", label: "duplicate seven" }]
  const { listbox } = engine(items)
  const keys = [...items.map((item) => item.value), "missing"]
  // The first lookups scan; after a few more the engine builds a Map.
  const scanned = keys.map((key) => listbox.find(key)?.label)
  const mapped = keys.map((key) => listbox.find(key)?.label)
  expect(mapped).toEqual(scanned)
  // A repeated key finds its last entry, as a Map of every key would.
  expect(scanned[7]).toBe("duplicate seven")
  expect(listbox.find("missing")).toBeUndefined()
  expect(listbox.find("item-49")?.value).toBe("item-49")
})

test("a data entry reads disabled from its data, live", () => {
  const { listbox } = engine([
    { value: "a", label: "A", disabled: true },
    { value: "b", label: "B" },
  ])
  const a = listbox.find("a")!
  const b = listbox.find("b")!
  expect(a.disabled).toBe(true)
  expect(b.disabled).toBe(false)
  expect(a).toMatchObject({ key: "a", value: "a", label: "A" })
})
