// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import { Checkbox, CheckboxGroup } from "../src/checkbox"
import { FieldLegend, FieldSet } from "../src/field"
import { Radio, RadioGroup } from "../src/radio"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

let root: Root | undefined
afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

async function render(element: React.ReactNode) {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () => root!.render(element))
}

const nameOf = (role: string) => {
  const group = document.querySelector(`[role="${role}"]`)!
  const ids = group.getAttribute("aria-labelledby")?.split(" ") ?? []
  return (
    group.getAttribute("aria-label") ??
    ids.map((id) => document.getElementById(id)?.textContent).join(" ")
  )
}

test("the legend names a radio group and a checkbox group in its field set", async () => {
  await render(
    <>
      <FieldSet>
        <FieldLegend>Size</FieldLegend>
        <RadioGroup defaultValue="medium">
          <Radio value="small" aria-label="Small" />
          <Radio value="medium" aria-label="Medium" />
        </RadioGroup>
      </FieldSet>
      <FieldSet>
        <FieldLegend>Extras</FieldLegend>
        <CheckboxGroup defaultValue={["red"]}>
          <Checkbox value="red" aria-label="Red" />
        </CheckboxGroup>
      </FieldSet>
    </>
  )
  expect(nameOf("radiogroup")).toBe("Size")
  expect(nameOf("group")).toBe("Extras")
})

test("a group's own name wins over the legend", async () => {
  await render(
    <FieldSet>
      <FieldLegend>Size</FieldLegend>
      <RadioGroup aria-label="Shirt size">
        <Radio value="small" aria-label="Small" />
      </RadioGroup>
    </FieldSet>
  )
  const group = document.querySelector('[role="radiogroup"]')!
  expect(group.getAttribute("aria-label")).toBe("Shirt size")
  expect(group.hasAttribute("aria-labelledby")).toBe(false)
})

test("a group takes the legend of the nearest field set", async () => {
  await render(
    <FieldSet>
      <FieldLegend>Order</FieldLegend>
      <FieldSet>
        <FieldLegend>Size</FieldLegend>
        <RadioGroup>
          <Radio value="small" aria-label="Small" />
        </RadioGroup>
      </FieldSet>
    </FieldSet>
  )
  expect(nameOf("radiogroup")).toBe("Size")
})

test("a group rendered as its own fieldset keeps its own legend", async () => {
  await render(
    <FieldSet>
      <FieldLegend>Order</FieldLegend>
      <RadioGroup render={<fieldset />}>
        <legend>Size</legend>
        <Radio value="small" aria-label="Small" />
      </RadioGroup>
    </FieldSet>
  )
  const group = document.querySelector('[role="radiogroup"]')!
  expect(group.hasAttribute("aria-labelledby")).toBe(false)
})

test("a name the group gets later replaces the legend", async () => {
  await render(
    <FieldSet>
      <FieldLegend>Size</FieldLegend>
      <RadioGroup>
        <Radio value="small" aria-label="Small" />
      </RadioGroup>
    </FieldSet>
  )
  const group = document.querySelector<HTMLElement>('[role="radiogroup"]')!
  expect(nameOf("radiogroup")).toBe("Size")
  group.setAttribute("aria-label", "Shirt size")
  group.querySelector<HTMLElement>('[role="radio"]')!.focus()
  expect(group.hasAttribute("aria-labelledby")).toBe(false)
})
