// An input drawn by a `render` snippet is still the primitive's element, so
// typing in it reaches a bound `value`.
import { flushSync, mount, unmount } from "svelte"
import { expect, test } from "vitest"
import App from "./apps/render-input-app.svelte"

test("typing in a rendered input updates its bound value", () => {
  const target = document.body.appendChild(document.createElement("div"))
  const app = mount(App, { target })
  flushSync()
  const input = target.querySelector("input")!
  input.value = "Ada"
  input.dispatchEvent(new Event("input", { bubbles: true }))
  flushSync()
  expect(app.shown()).toBe("Ada")
  unmount(app)
  target.remove()
})
