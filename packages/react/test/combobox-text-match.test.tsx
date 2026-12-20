// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "../src/combobox"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
Element.prototype.getAnimations ??= () => []

let root: Root | undefined

afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

const countries = [
  ["1", "France"],
  ["2", "Chile"],
  ["3", "Japan"],
]

const app = (
  <Combobox>
    <ComboboxInput aria-label="Country" />
    <ComboboxContent>
      <ComboboxList>
        {countries.map(([value, name]) => (
          <ComboboxItem key={value} value={value}>
            {name}
          </ComboboxItem>
        ))}
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
)

async function type(text: string) {
  const input = document.querySelector("input")!
  await React.act(async () => {
    input.focus()
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value"
    )!.set!.call(input, text)
    input.dispatchEvent(new Event("input", { bubbles: true }))
  })
}

const shown = () =>
  [...document.querySelectorAll<HTMLElement>('[role="option"]')]
    .filter((option) => !option.hidden)
    .map((option) => option.textContent)

test.each([
  ["", app],
  [" in strict mode", <React.StrictMode key="strict">{app}</React.StrictMode>],
])(
  "typing opens a combobox on the options whose text matches%s",
  async (_, tree) => {
    await React.act(async () => {
      root = createRoot(
        document.body.appendChild(document.createElement("div"))
      )
      root.render(tree)
    })
    await type("fr")
    expect(shown()).toEqual(["France"])
    await type("j")
    expect(shown()).toEqual(["Japan"])
    await type("")
    expect(shown()).toEqual(["France", "Chile", "Japan"])
  }
)
