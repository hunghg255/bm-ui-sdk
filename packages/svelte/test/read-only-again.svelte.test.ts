// A part the core makes read-only stays read-only each time it turns so,
// though Svelte writes `readonly` through the `readOnly` property.
import { flushSync, mount, unmount } from "svelte"
import { expect, test } from "vitest"
import App from "./apps/read-only-again-app.svelte"

test("an OTP input and a number input made read-only again stay read-only", () => {
  const props = $state({ readOnly: false })
  const app = mount(App, { target: document.body, props })
  const seen: boolean[][] = []
  for (const readOnly of [true, false, true, false, true]) {
    props.readOnly = readOnly
    flushSync()
    seen.push(
      [
        ...document.querySelectorAll<HTMLInputElement>('input[type="text"]'),
      ].map((input) => input.readOnly)
    )
  }
  expect(seen).toEqual([
    [true, true],
    [false, false],
    [true, true],
    [false, false],
    [true, true],
  ])
  unmount(app)
  document.body.replaceChildren()
})
