// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { createRovingFocus } from "../src/foundation/focus/roving-focus"
import { createStore } from "../src/foundation/kernel/store"

afterEach(() => document.body.replaceChildren())
const tick = () => new Promise((resolve) => setTimeout(resolve))

test("a stop set back to null after the claimed item left still leaves one tab stop", async () => {
  const store = createStore({ focused: null as string | null }, [])
  const roving = createRovingFocus(
    { store, onDestroy: () => {} },
    { slot: "item", key: "focused" }
  )
  const keys = ["a", "b", "c"]
  // First render (before bind): every item asks for its tabindex, "a" claims.
  expect(
    keys.map((k) => roving.tabIndex(store.get(), { key: k, props: {} }))
  ).toEqual(["0", "-1", "-1"])
  const els: Record<string, HTMLElement> = {}
  const leaves: Record<string, () => void> = {}
  for (const k of keys) {
    els[k] = document.body.appendChild(document.createElement("button"))
    leaves[k] = roving.bind(els[k], { key: k, props: {} })
  }
  await tick()
  expect(store.get().focused).toBe("a")
  els.a.remove()
  leaves.a()
  await tick()
  expect(store.get().focused).toBe("b")
  // Someone starts the group over, as date-picker-api.ts:222 / carousel-api.ts:847 do.
  store.set({ focused: null })
  await tick()
  const live = ["b", "c"].map((k) =>
    roving.tabIndex(store.get(), { key: k, props: {} })
  )
  expect(live.filter((t) => t === "0")).toHaveLength(1)
})
