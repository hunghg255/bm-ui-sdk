// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import { createAgent } from "../src/agent"
import { Input } from "../src/input"
import { Textarea } from "../src/textarea"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

let root: Root | undefined
afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

const fields = [
  ["an Input", Input],
  ["a Textarea", Textarea as unknown as typeof Input],
] as const

async function setValue(Field: typeof Input, value: unknown) {
  const changes: unknown[] = []
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () =>
    root!.render(
      <Field
        aria-label="Code"
        maxLength={3}
        onValueChange={(value) => changes.push(value)}
      />
    )
  )
  let ok: boolean | undefined
  await React.act(async () => {
    ok = (
      await createAgent().act({
        steps: [{ ref: "Code", action: "setValue", args: [value] }],
      })
    ).ok
  })
  const field = document.querySelector<HTMLInputElement>("input, textarea")!
  return { ok, changes, shown: field.value }
}

test.each(
  fields.flatMap(([name, Field]) =>
    [null, { a: 1 }, ["a", "b"], true, "abcdef"].map(
      (value) => [JSON.stringify(value), name, Field, value] as const
    )
  )
)("an agent's setValue refuses %s on %s", async (_, __, Field, value) => {
  expect(await setValue(Field, value)).toEqual({
    ok: false,
    changes: [],
    shown: "",
  })
})

test.each(fields)(
  "an agent's setValue on %s takes text that fits, and a number as text",
  async (_, Field) => {
    expect(await setValue(Field, "abc")).toEqual({
      ok: true,
      changes: ["abc"],
      shown: "abc",
    })
    await React.act(async () => root?.unmount())
    document.body.replaceChildren()
    expect(await setValue(Field, 42)).toEqual({
      ok: true,
      changes: ["42"],
      shown: "42",
    })
  }
)
