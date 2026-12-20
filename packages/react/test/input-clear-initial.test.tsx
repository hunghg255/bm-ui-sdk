// @vitest-environment jsdom
import * as React from "react"
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import { Input, InputClear, InputGroup } from "../src/input"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

let root: Root | undefined
afterEach(() => {
  act(() => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

test.each([
  ["defaultValue", { defaultValue: "example.com" }],
  ["value", { value: "example.com", onValueChange: () => {} }],
] as const)(
  "the clear button shows from the first render when %s starts with text",
  (_, props) => {
    const container = document.body.appendChild(document.createElement("div"))
    root = createRoot(container)
    act(() =>
      root!.render(
        <InputGroup>
          <Input aria-label="Website" {...props} />
          <InputClear aria-label="Clear website" />
        </InputGroup>
      )
    )
    expect(
      document.querySelector('[aria-label="Clear website"]')
    ).not.toBeNull()
  }
)
