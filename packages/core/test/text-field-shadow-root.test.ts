// @vitest-environment jsdom
import { expect, test } from "vitest"
import { textFieldAdapter } from "../src/foundation/text/caret"

test("a field focused inside a shadow root reads its caret", () => {
  const host = document.body.appendChild(document.createElement("div"))
  const field = host
    .attachShadow({ mode: "open" })
    .appendChild(document.createElement("textarea"))
  field.value = "hi @"
  field.focus()
  field.setSelectionRange(4, 4)
  const adapter = textFieldAdapter(field)
  expect(adapter.textBefore(2)).toEqual({ text: " @", offset: 2 })
  expect(adapter.selection()).toEqual({ start: 4, end: 4 })
  host.remove()
})
