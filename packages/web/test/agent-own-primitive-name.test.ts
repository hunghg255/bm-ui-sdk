// @vitest-environment jsdom
import { createChange, definePrimitive } from "@ui-sdk/core"
import { expect, test } from "vitest"
import { createAgent } from "../src/agent"
import { createParts } from "../src/define-element"

const wizard = definePrimitive({
  name: "wizard",
  options: {
    value: "string",
    defaultValue: "string",
    onValueChange: "callback",
  },
  controlled: ["value"],
  state: (options: {
    value?: string
    defaultValue?: string
    onValueChange?: (value: string) => void
  }) => ({
    value: options.value ?? options.defaultValue ?? "",
  }),
  sync: (options) =>
    options.value === undefined ? {} : { value: options.value },
  api: (context) => {
    const change = createChange(context)
    return {
      setValue: (value: string, event?: Event) =>
        change("value", value, { reason: "item-press", event }),
    }
  },
  slots: (slot) => ({
    root: slot({}),
    nav: slot({}),
    content: slot<{ value: string }, { value: string }>({
      props: { value: "string" },
      attrs: (state, part) => ({
        hidden: part.key === state.value ? undefined : "",
      }),
    }),
  }),
  agent: { actions: ["setValue"] },
})
createParts(wizard, {
  root: "test-wizard",
  nav: "test-wizard-nav",
  content: "test-wizard-content",
})

test("a primitive with content but no trigger is named by its nav, not its shown content", async () => {
  document.body.innerHTML = `
    <test-wizard default-value="source">
      <test-wizard-nav aria-label="Connection setup">
        <button type="button" id="step-source">Source</button>
        <button type="button" id="step-destination">Destination</button>
      </test-wizard-nav>
      <test-wizard-content value="source" aria-labelledby="step-source">From</test-wizard-content>
      <test-wizard-content value="destination" aria-labelledby="step-destination">To</test-wizard-content>
    </test-wizard>`
  await new Promise((resolve) => setTimeout(resolve, 10))
  const agent = createAgent()
  const label = () =>
    agent.snapshot().find((entry) => entry.component === "wizard")?.label
  expect(label()).toBe("Connection setup")
  const result = await agent.act({
    steps: [
      { ref: "Connection setup", action: "setValue", args: ["destination"] },
    ],
  })
  expect(result.ok, result.error?.message).toBe(true)
  expect(label()).toBe("Connection setup")
})
