import { render } from "@solidjs/web"
import { flush } from "solid-js"
import { afterEach, expect, test } from "vitest"
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
} from "../src/combobox"
import { Dialog, DialogContent } from "../src/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger } from "../src/select"

Element.prototype.scrollIntoView ??= () => {}

let dispose = () => {}

function mount(code: () => any) {
  const root = document.createElement("div")
  document.body.append(root)
  dispose = render(code, root)
  flush()
}

afterEach(() => {
  dispose()
  document.body.replaceChildren()
})

const settle = async () => {
  for (let i = 0; i < 3; i++) {
    await Promise.resolve()
  }
  flush()
}

const options = () =>
  [...document.querySelectorAll('[role="option"]')].map(
    (option) => option.textContent
  )

test("a data select keeps its own list around a select with its own content", async () => {
  mount(() => (
    <Select items={["apple", "banana"]} defaultOpen>
      <SelectTrigger aria-label="Fruit" />
      <Select>
        <SelectTrigger aria-label="Size" />
        <SelectContent>
          <SelectItem value="small">Small</SelectItem>
        </SelectContent>
      </Select>
    </Select>
  ))
  await settle()
  expect(options()).toEqual(["apple", "banana"])
})

test("a data combobox keeps its own list around a combobox with its own content", async () => {
  mount(() => (
    <Combobox items={["apple", "banana"]} defaultOpen>
      <ComboboxInput aria-label="Fruit" />
      <Combobox>
        <ComboboxInput aria-label="Size" />
        <ComboboxContent>
          <ComboboxItem value="small">Small</ComboboxItem>
        </ComboboxContent>
      </Combobox>
    </Combobox>
  ))
  await settle()
  expect(options()).toEqual(["apple", "banana"])
})

test("a dialog inside another's content renders where that content does", async () => {
  const fromRoot = document.body.appendChild(document.createElement("div"))
  const fromContent = document.body.appendChild(document.createElement("div"))
  mount(() => (
    <Dialog container={fromRoot} defaultOpen>
      <DialogContent container={fromContent} aria-label="Outer">
        <Dialog defaultOpen>
          <DialogContent aria-label="Inner" />
        </Dialog>
      </DialogContent>
    </Dialog>
  ))
  await settle()
  const inner = document.querySelector('[aria-label="Inner"]')
  expect(inner).not.toBeNull()
  expect(fromContent.contains(inner)).toBe(true)
  expect(fromRoot.contains(inner)).toBe(false)
})
