// @vitest-environment jsdom
import { expect, test } from "vitest"
import { createGridFocus, type GridCell } from "../src/index"

test("a grid whose active row was removed gives the tab stop to the first cell", () => {
  let state: { active: GridCell | null } = { active: null }
  let rowCount = 3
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
    rows: () => rowCount,
    cols: () => 1,
  })
  grid.focus({ row: 1, col: 0 }, { reason: "item-press" })
  rowCount = 1 // rows 1 and 2 deleted from the data
  const stops = Array.from({ length: rowCount }, (_, row) =>
    grid.tabIndex(state, { row, col: 0 })
  )
  expect(stops).toEqual(["0"])
  // A key moves from the cell with the stop, not from the row that left.
  grid.keydown(new KeyboardEvent("keydown", { key: "ArrowDown" }))
  expect(state.active).toEqual({ row: 0, col: 0 })
})
