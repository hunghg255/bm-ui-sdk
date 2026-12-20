// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { waterfall } from "../src/components/waterfall/waterfall"
import { bind } from "../src/foundation/kernel/part"
import { createAgent } from "../src/page/agent/agent"

let cleanups: (() => void)[] = []

afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.innerHTML = ""
})

function mountTrace() {
  const instance = waterfall({
    id: "trace",
    defaultValue: "build",
    items: [
      {
        value: "build",
        label: "Build",
        start: 0,
        duration: 900,
        children: [{ value: "test", label: "Test", start: 0, duration: 300 }],
      },
    ],
  })
  const el = document.body.appendChild(document.createElement("div"))
  el.setAttribute("aria-label", "Trace")
  cleanups.push(bind(instance.part("root"), el), () => instance.destroy())
  return instance
}

test.each([
  ["setValue", "nope"],
  ["setValue", ["build"]],
  ["setValue", {}],
  ["expand", "nope"],
])("%s with %j fails and changes nothing", async (action, value) => {
  const instance = mountTrace()
  const outcome = await createAgent().act({
    steps: [{ ref: "Trace", action, args: [value] }],
  })
  expect(outcome.ok).toBe(false)
  expect(instance.api.getValue()).toBe("build")
  expect(instance.api.getExpanded()).toEqual([])
})

test("setValue with a span's label selects it", async () => {
  const instance = mountTrace()
  const outcome = await createAgent().act({
    steps: [{ ref: "Trace", action: "setValue", args: ["Test"] }],
  })
  expect(outcome.ok).toBe(true)
  expect(instance.api.getValue()).toBe("test")
})
