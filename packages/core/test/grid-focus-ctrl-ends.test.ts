// @vitest-environment jsdom
import { expect, test } from "vitest"
import { createGridFocus, type GridCell } from "../src/index"

// A 3-column grid of `count` cells, with the cells before `start` and from `count` on disabled.
function press(key: string, from: GridCell, count: number, start = 0) {
  let state = { active: from }
  const context = {
    store: {
      get: () => state,
      set: (patch: Partial<typeof state>) => (state = { ...state, ...patch }),
    },
    options: () => ({}),
    parts: () => [],
  }
  const grid = createGridFocus(context as never, {
    key: "active",
    rows: () => Math.ceil(count / 3),
    cols: () => 3,
    disabled: ({ row, col }) => row * 3 + col < start || row * 3 + col >= count,
  })
  grid.keydown(new KeyboardEvent("keydown", { key, ctrlKey: true }))
  return state.active
}

test("Control+End reaches the last cell when the last row isn't full", () => {
  expect(press("End", { row: 0, col: 0 }, 13)).toEqual({ row: 4, col: 0 })
})

test("Control+Home reaches the first cell when the first row starts late", () => {
  expect(press("Home", { row: 3, col: 2 }, 12, 2)).toEqual({ row: 0, col: 2 })
})

test("Control+Home and Control+End still reach the corners of a full grid", () => {
  expect(press("Home", { row: 2, col: 1 }, 9)).toEqual({ row: 0, col: 0 })
  expect(press("End", { row: 0, col: 1 }, 9)).toEqual({ row: 2, col: 2 })
})
