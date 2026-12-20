// Svelte tracks a `$state` object changed in place, like `crop.x = 0.3`, so a
// component given it follows from its first render on.
import { flushSync, mount, unmount } from "svelte"
import { expect, test } from "vitest"
import App from "./apps/in-place-objects-app.svelte"

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

test("a crop changed in place reaches the cropper", () => {
  const target = document.body.appendChild(document.createElement("div"))
  const app = mount(App, { target })
  flushSync()
  expect(app.shown()).toBe(0.1)
  app.nudge()
  flushSync()
  expect(app.shown()).toBe(0.3)
  unmount(app)
  target.remove()
})
