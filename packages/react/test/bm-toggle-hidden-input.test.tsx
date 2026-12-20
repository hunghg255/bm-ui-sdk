// @vitest-environment jsdom
// bm-ui-sdk: the hidden input renders only when the control takes part in a
// form, and an author's tabIndex reaches the control.
import { act } from "react"
import { createRoot } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import { Checkbox, CheckboxGroup } from "../src/checkbox"
import { Switch } from "../src/switch"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

afterEach(() => document.body.replaceChildren())

async function mount(node: React.ReactNode) {
  const root = document.body.appendChild(document.createElement("div"))
  await act(async () => createRoot(root).render(node))
  return root
}

const inputs = (root: HTMLElement) => root.querySelectorAll("input").length

test("a nameless checkbox or switch renders no hidden input", async () => {
  const root = await mount(
    <>
      <Checkbox aria-label="A" />
      <Switch aria-label="B" />
    </>
  )
  expect(inputs(root)).toBe(0)
  expect(
    root.querySelectorAll('[role="checkbox"],[role="switch"]').length
  ).toBe(2)
})

test("name, required, form, a group or hiddenInput render it", async () => {
  const root = await mount(
    <>
      <Checkbox aria-label="name" name="a" />
      <Checkbox aria-label="required" required />
      <Checkbox aria-label="form" form="f" />
      <Checkbox aria-label="forced" hiddenInput />
      <Switch aria-label="switch name" name="s" />
      <Switch aria-label="switch forced" hiddenInput />
    </>
  )
  expect(inputs(root)).toBe(6)
  const group = await mount(
    <CheckboxGroup aria-label="G">
      <Checkbox value="x" aria-label="X" />
    </CheckboxGroup>
  )
  expect(
    group.querySelectorAll('input[type="checkbox"]').length
  ).toBeGreaterThan(0)
})

test("hiddenInput={false} drops it even with a name", async () => {
  const root = await mount(
    <Checkbox aria-label="A" name="a" hiddenInput={false} />
  )
  expect(inputs(root)).toBe(0)
})

test("a nameless checkbox still toggles on click", async () => {
  const root = await mount(<Checkbox aria-label="A" />)
  const box = root.querySelector<HTMLElement>('[role="checkbox"]')!
  await act(async () => box.click())
  expect(box.getAttribute("aria-checked")).toBe("true")
})

test("an author's tabIndex reaches the checkbox and the switch", async () => {
  const root = await mount(
    <>
      <Checkbox aria-label="A" tabIndex={-1} />
      <Switch aria-label="B" tabIndex={-1} />
      <Checkbox aria-label="C" />
    </>
  )
  const [a, b, c] = root.querySelectorAll<HTMLElement>("[role]")
  expect(a!.getAttribute("tabindex")).toBe("-1")
  expect(b!.getAttribute("tabindex")).toBe("-1")
  expect(c!.getAttribute("tabindex")).toBe("0")
})
