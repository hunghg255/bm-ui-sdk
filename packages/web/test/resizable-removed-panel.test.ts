// @vitest-environment jsdom
import { setFlagsFromString } from "node:v8"
import { runInNewContext } from "node:vm"
import { beforeAll, expect, test } from "vitest"
import { defineResizableElements } from "../src/resizable"

setFlagsFromString("--expose-gc")
const gc = runInNewContext("gc") as () => void
const wait = (ms = 10) => new Promise((resolve) => setTimeout(resolve, ms))

beforeAll(() => {
  ;(
    Element.prototype as { getAnimations?: () => Animation[] }
  ).getAnimations ??= () => []
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
  defineResizableElements()
})

test("a panel taken out of a group still on the page is let go", async () => {
  document.body.innerHTML = `
    <ui-resizable>
      <ui-resizable-panel default-size="60"><div>Markdown</div></ui-resizable-panel>
      <ui-resizable-handle aria-label="Resize markdown"></ui-resizable-handle>
      <ui-resizable-panel default-size="40"><div>Preview</div></ui-resizable-panel>
    </ui-resizable>`
  await wait()
  const panel = new WeakRef(document.querySelectorAll("ui-resizable-panel")[1])
  panel.deref()!.remove()
  await wait()
  gc()
  expect(panel.deref()).toBeUndefined()
  document.body.replaceChildren()
})
