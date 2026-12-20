// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "../src/command"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
Element.prototype.getAnimations ??= () => []
Element.prototype.scrollIntoView ??= () => {}

let root: Root | undefined
afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

async function search(empty: boolean) {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () =>
    root!.render(
      <Command>
        <CommandInput aria-label="Search commands" />
        {empty && <CommandEmpty>No commands found.</CommandEmpty>}
        <CommandList>
          <CommandItem value="new-file">New file</CommandItem>
        </CommandList>
      </Command>
    )
  )
  const input = document.querySelector("input")!
  await React.act(async () => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value"
    )!.set!.call(input, "zzz")
    input.dispatchEvent(new Event("input", { bubbles: true }))
  })
  await React.act(() => new Promise((resolve) => setTimeout(resolve, 1500)))
  return [...document.querySelectorAll("[aria-live]")]
    .filter((region) => region.getAttribute("aria-live") !== "off")
    .map((region) => region.textContent?.trim())
    .filter(Boolean)
}

test("a search with no match is said once, by the empty part", async () => {
  expect(await search(true)).toEqual(["No commands found."])
})

test("without an empty part, a search with no match is still said", async () => {
  expect(await search(false)).toEqual(["No results"])
})
