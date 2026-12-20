// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import { Popover, PopoverContent, PopoverTrigger } from "../src/popover"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
Element.prototype.getAnimations ??= () => []

let root: Root | undefined
let shown: string[] = []
const { showPopover } = HTMLElement.prototype
afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  shown = []
  HTMLElement.prototype.showPopover = showPopover
  document.body.replaceChildren()
})

function nest(depth: number, level = 0): React.ReactNode {
  if (level === depth) {
    return "Leaf"
  }
  return (
    <Popover defaultOpen modal={false}>
      <PopoverTrigger>Level {level}</PopoverTrigger>
      <PopoverContent aria-label={`Level ${level}`}>
        {nest(depth, level + 1)}
      </PopoverContent>
    </Popover>
  )
}

test("nested popovers mounted open together stack in order without showing again per ancestor", async () => {
  HTMLElement.prototype.showPopover = function (this: HTMLElement) {
    const label = this.getAttribute("aria-label")
    if (label) {
      shown.push(label)
    }
  }
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () => root!.render(nest(8)))
  expect(shown).toHaveLength(36)
  const last = (label: string) => shown.lastIndexOf(label)
  const order = Array.from({ length: 8 }, (_, level) => last(`Level ${level}`))
  expect(order).toEqual([...order].sort((a, b) => a - b))
})
