import { flushSync, mount, unmount } from "svelte"
import { expect, test } from "vitest"
import { createAgent } from "../src/agent"
import App from "./apps/combobox-placeholder-app.svelte"

test("an agent's snapshot reads an empty combobox's placeholder from its input", () => {
  const target = document.body.appendChild(document.createElement("div"))
  const app = mount(App, { target })
  flushSync()
  const entry = createAgent()
    .snapshot()
    .find((component) => component.component === "combobox")
  expect(entry?.placeholder).toBe("Select a framework")
  unmount(app)
  target.remove()
})
