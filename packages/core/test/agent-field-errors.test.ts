// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { field } from "../src/components/field/field"
import { createAgent } from "../src/page/agent/agent"
import { mount } from "../src/testing/mount"

const mounts: { unmount: () => void }[] = []
afterEach(() => {
  mounts.splice(0).forEach((mounted) => mounted.unmount())
  document.body.replaceChildren()
})

test("a field's errors reach the agent as their text", async () => {
  mounts.push(
    mount(
      field,
      { invalid: true },
      `<root><label>Email</label><input /><error>This email is already taken.</error></root>`
    )
  )
  await Promise.resolve()
  const agent = createAgent()
  const entry = agent
    .snapshot()
    .find((component) => component.component === "field")
  expect(entry?.errors).toEqual(["This email is already taken."])
})
