// @vitest-environment jsdom
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import {
  Select,
  SelectContent,
  SelectInput,
  SelectItem,
  SelectList,
  SelectTrigger,
  SelectValue,
} from "../src/select"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

let root: Root | undefined

afterEach(async () => {
  await act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

const fruits = ["Apple", "Banana", "Cherry"]
const settle = () => new Promise((resolve) => setTimeout(resolve, 20))

test("a search field filters the items a select renders itself while it has items", async () => {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await act(async () => {
    root!.render(
      <Select items={fruits} defaultOpen>
        <SelectTrigger aria-label="Fruit">
          <SelectValue placeholder="Pick" />
        </SelectTrigger>
        <SelectContent>
          <SelectInput aria-label="Search fruit" />
          <SelectList>
            {fruits.map((fruit) => (
              <SelectItem key={fruit} value={fruit}>
                {fruit}
              </SelectItem>
            ))}
          </SelectList>
        </SelectContent>
      </Select>
    )
    await settle()
  })
  const input = document.querySelector<HTMLInputElement>("input")!
  await act(async () => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value"
    )!.set!.call(input, "ban")
    input.dispatchEvent(new Event("input", { bubbles: true }))
    await settle()
  })
  const shown = [...document.querySelectorAll("[role=option]")]
    .filter((option) => !(option as HTMLElement).hidden)
    .map((option) => option.textContent)
  expect(shown).toEqual(["Banana"])
})
