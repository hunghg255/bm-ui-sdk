// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test, vi } from "vitest"
import { Example } from "../../../examples/components/switch/react/async"
import { createAgent } from "../src/agent"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

let root: Root | undefined
afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

test("the Saving on Toggle example saves an agent's change before it shows", async () => {
  vi.useFakeTimers()
  const log = vi.spyOn(console, "log").mockImplementation(() => {})
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () => root!.render(<Example />))
  const result = createAgent().act({
    steps: [{ ref: "Automatic backups", action: "setChecked", args: [true] }],
  })
  await React.act(() => vi.advanceTimersByTimeAsync(2000))
  expect((await result).ok).toBe(true)
  expect(log.mock.calls.map(([message]) => message)).toEqual([
    "Saving…",
    "Saved: on",
  ])
  expect(
    document.querySelector('[role="switch"]')!.getAttribute("aria-checked")
  ).toBe("true")
})
