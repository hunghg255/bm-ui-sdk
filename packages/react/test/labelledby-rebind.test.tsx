// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import { FieldLegend, FieldSet } from "../src/field"
import { Radio, RadioGroup } from "../src/radio"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

let root: Root | undefined
afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

const group = (visible = true) => (
  <React.Activity mode={visible ? "visible" : "hidden"}>
    <FieldSet>
      <FieldLegend>Size</FieldLegend>
      <RadioGroup>
        <Radio value="small" aria-label="Small" />
      </RadioGroup>
    </FieldSet>
  </React.Activity>
)

// A rebind keeps owning the aria-labelledby an earlier bind wrote, so a name
// the group gets later still replaces the legend.
async function expectLaterNameWins() {
  const el = document.querySelector<HTMLElement>('[role="radiogroup"]')!
  const legend = document.querySelector('[data-slot="field-legend"]')!
  expect(el.getAttribute("aria-labelledby")).toBe(legend.id)
  el.setAttribute("aria-label", "Shirt size")
  el.querySelector<HTMLElement>('[role="radio"]')!.focus()
  expect(el.hasAttribute("aria-labelledby")).toBe(false)
}

test("StrictMode's second bind owns the legend name the first wrote", async () => {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () =>
    root!.render(<React.StrictMode>{group()}</React.StrictMode>)
  )
  await expectLaterNameWins()
})

test("a group shown again by <Activity> owns the legend name it wrote", async () => {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () => root!.render(group()))
  await React.act(async () => root!.render(group(false)))
  await React.act(async () => root!.render(group(true)))
  await expectLaterNameWins()
})
