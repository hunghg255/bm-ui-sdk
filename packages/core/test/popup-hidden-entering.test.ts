// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { createStore } from "../src/foundation/kernel/store"
import { createPopupLayer, modalTriple } from "../src/foundation/popups/popup"

const unbinds: (() => void)[] = []

afterEach(() => {
  unbinds.splice(0).forEach((unbind) => unbind())
  document.body.replaceChildren()
})

const settle = () => new Promise((done) => setTimeout(done))

// What asks for running transitions as the popup opens, which content that
// wasn't showing skips.
async function open(bindOpen: boolean) {
  const trigger = document.body.appendChild(document.createElement("button"))
  const el = document.body.appendChild(document.createElement("div"))
  let asked = 0
  el.getAnimations = () => (asked++, [])
  const store = createStore({ open: false, mounted: false }, [])
  const popup = createPopupLayer({
    preset: "popover",
    store,
    trigger: () => trigger,
    close: () => store.set({ open: false }),
    modal: () => modalTriple(false),
  })
  if (!bindOpen) {
    el.hidden = true
    unbinds.push(popup.bind(el, {}))
    await settle()
  }
  popup.opening("pointer")
  store.set({ open: true })
  if (bindOpen) {
    unbinds.push(popup.bind(el, {}))
  }
  await settle()
  expect(el.hidden).toBe(false)
  return asked
}

test("content bound while hidden opens like content that binds open", async () => {
  expect(await open(false)).toBe(await open(true))
})
