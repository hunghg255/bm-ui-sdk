// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest"
import { checkbox } from "../src/components/checkbox/checkbox"
import { bind } from "../src/foundation/kernel/part"
import { createAgent } from "../src/page/agent/agent"

let cleanups: (() => void)[] = []
afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.innerHTML = ""
  vi.useRealTimers()
})

function mountCheckbox(
  options: Parameters<typeof checkbox>[0],
  text: string,
  into: HTMLElement = document.body
) {
  const instance = checkbox(options)
  const label = document.createElement("label")
  const el = document.createElement("button")
  label.append(el, text)
  into.append(label)
  const unbind = bind(instance.part("root"), el)
  cleanups.push(() => {
    unbind()
    instance.destroy()
  })
  return instance
}

test("a step after a change its parent takes late waits for the page to render it", async () => {
  vi.useFakeTimers()
  const main = document.body.appendChild(document.createElement("main"))
  const terms = mountCheckbox({ id: "terms" }, "Accept the terms", main)
  const options = { id: "panel", checked: false }
  const panel = mountCheckbox(
    {
      ...options,
      // Like a parent that opens a modal after a request, which then renders
      // a moment after its state, making the page behind it inert.
      onCheckedChange: (checked) =>
        setTimeout(() => {
          panel.setOptions({ ...options, checked })
          setTimeout(() => main.setAttribute("inert", ""), 30)
        }, 100),
    },
    "Show the panel"
  )
  const agent = createAgent()
  const outcome = agent.act({
    steps: [
      { ref: "Show the panel", action: "setChecked", args: [true] },
      { ref: "Accept the terms", action: "setChecked", args: [true] },
    ],
  })
  await vi.advanceTimersByTimeAsync(2000)
  expect((await outcome).error?.message).toMatch(/is behind what is open/)
  expect(terms.get().checked).toBe(false)
})
