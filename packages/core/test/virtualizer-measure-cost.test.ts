// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { createVirtualizer } from "../src/index"

afterEach(() => {
  document.body.innerHTML = ""
})

// A 400px scroller and rows that measure 32px, as jsdom has no layout.
function setup(count: number) {
  const scroller = document.createElement("div")
  Object.defineProperties(scroller, {
    clientHeight: { get: () => 400 },
    clientWidth: { get: () => 300 },
  })
  document.body.append(scroller)
  let keys = 0
  const rows = createVirtualizer({
    count: () => count,
    estimate: () => 20,
    key: (index) => (keys++, `line-${index}`),
  })
  rows.connect(scroller)
  const row = (start: number) => {
    const el = document.createElement("div")
    el.getBoundingClientRect = () =>
      ({ width: 300, height: 32, top: start, left: 0 }) as DOMRect
    scroller.append(el)
    return el
  }
  return { rows, row, keys: () => keys }
}

test("measuring a row doesn't read every row's key again", () => {
  const { rows, row, keys } = setup(100_000)
  const items = rows.items()
  const before = keys()
  for (const item of items) {
    rows.measure(item.index, row(item.start))
  }
  expect((keys() - before) / items.length).toBeLessThan(1000)
})

test("rows after a measured one move by its new size", () => {
  const { rows, row } = setup(1000)
  const [first, second] = rows.items()
  rows.measure(first.index, row(first.start))
  const after = rows.items()
  expect(after[1].start).toBe(32)
  expect(after[2].start).toBe(52)
  rows.measure(second.index, row(after[1].start))
  expect(rows.items()[2].start).toBe(64)
  expect(rows.size()).toBe(32 * 2 + 20 * 998)
})
