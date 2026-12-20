// @vitest-environment jsdom
import { definePrimitive } from "@ui-sdk/core"
import { expect, test } from "vitest"
import { createAgent } from "../src/agent"
import { createParts } from "../src/define-element"

const dial = definePrimitive({
  name: "dial",
  options: { labels: "value" },
  state: (options: { labels?: Record<string, string> }) => ({
    labels: options.labels ?? {},
  }),
  sync: (options) => ({ labels: options.labels ?? {} }),
  api: () => ({ reset: () => true }),
  slots: (slot) => ({ root: slot({ role: "group" }) }),
  agent: { actions: ["reset"] },
})
createParts(dial, { root: { tag: "test-dial", api: ["reset"] } })

test("a component whose element has a labels option is still named in the snapshot", async () => {
  document.body.innerHTML = `<test-dial aria-label="Mixer"></test-dial>`
  ;(
    document.querySelector("test-dial") as HTMLElement & { labels: object }
  ).labels = { a: "Channel A" }
  await new Promise((resolve) => setTimeout(resolve))
  const snapshot = createAgent().snapshot()
  expect(snapshot.map((entry) => entry.label)).toContain("Mixer")
})
