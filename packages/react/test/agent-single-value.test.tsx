// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import { createAgent } from "../src/agent"
import { Radio, RadioGroup } from "../src/radio"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "../src/segmented-control"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

let root: Root | undefined
afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

async function setValue(view: React.ReactNode, value: unknown) {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () => root!.render(view))
  const agent = createAgent()
  let ok: boolean | undefined
  await React.act(async () => {
    ok = (
      await agent.act({
        steps: [{ ref: "View", action: "setValue", args: [value] }],
      })
    ).ok
  })
  const checked = [...document.querySelectorAll('[role="radio"]')].map(
    (radio) => radio.getAttribute("aria-checked")
  )
  return { ok, checked }
}

const radios = (
  <RadioGroup aria-label="View" defaultValue="list">
    <Radio value="list" aria-label="List" />
    <Radio value="grid" aria-label="Grid" />
  </RadioGroup>
)

const segments = (
  <SegmentedControl aria-label="View" defaultValue="list">
    <SegmentedControlItem value="list">List</SegmentedControlItem>
    <SegmentedControlItem value="grid">Grid</SegmentedControlItem>
  </SegmentedControl>
)

test.each([
  [["grid"], "a radio group", radios],
  ["", "a radio group", radios],
  [["grid"], "a segmented control", segments],
  [[], "a segmented control", segments],
  ["", "a segmented control", segments],
] as const)("an agent's setValue refuses %j on %s", async (value, _, view) => {
  expect(await setValue(view, value)).toEqual({
    ok: false,
    checked: ["true", "false"],
  })
})

test.each([
  ["a radio group", radios],
  ["a segmented control", segments],
])(
  "an agent's setValue on %s still takes a value or a label",
  async (_, view) => {
    expect(await setValue(view, "grid")).toEqual({
      ok: true,
      checked: ["false", "true"],
    })
    await React.act(async () => root?.unmount())
    document.body.replaceChildren()
    expect(await setValue(view, "Grid")).toEqual({
      ok: true,
      checked: ["false", "true"],
    })
  }
)

test('an agent\'s setValue on a radio group takes "" when an item has it', async () => {
  expect(
    await setValue(
      <RadioGroup aria-label="View" defaultValue="list">
        <Radio value="list" aria-label="List" />
        <Radio value="" aria-label="Any" />
      </RadioGroup>,
      ""
    )
  ).toEqual({ ok: true, checked: ["false", "true"] })
})
