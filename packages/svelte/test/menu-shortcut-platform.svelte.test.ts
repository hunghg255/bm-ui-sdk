import { flushSync, mount, tick, unmount } from "svelte"
import { afterEach, expect, test } from "vitest"
import App from "./apps/menu-shortcut-platform-app.svelte"

let cleanup: (() => void) | undefined
afterEach(() => {
  cleanup?.()
  cleanup = undefined
})

test("a hint without mod shows the Mac keys on a Mac", async () => {
  Object.defineProperty(navigator, "platform", {
    value: "MacIntel",
    configurable: true,
  })
  const target = document.body.appendChild(document.createElement("div"))
  const app = mount(App, { target })
  cleanup = () => {
    unmount(app)
    target.remove()
  }
  flushSync()
  await tick()
  flushSync()
  expect(document.querySelector('[role="menuitem"]')!.textContent).toContain(
    "⌫"
  )
})
