// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "../src/dialog"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
Element.prototype.getAnimations ??= () => []
HTMLElement.prototype.showPopover ??= function () {}
HTMLElement.prototype.hidePopover ??= function () {}

let root: Root | undefined
afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

const settle = () =>
  React.act(() => new Promise((resolve) => setTimeout(resolve, 20)))
const outer = () =>
  document.querySelector<HTMLElement>('[aria-label="Settings"]')!

let step: React.Dispatch<React.SetStateAction<number>> = () => {}

// A wizard whose second step opens a confirm dialog of its own, mounted open,
// and gone again when the step changes, without closing first.
function Wizard({ start = 1 }: { start?: number }) {
  const [current, setCurrent] = React.useState(start)
  step = setCurrent
  return (
    <Dialog defaultOpen modal={false}>
      <DialogTrigger>Settings</DialogTrigger>
      <DialogContent aria-label="Settings">
        <DialogTitle>Settings</DialogTitle>
        {current === 2 ? (
          <Dialog defaultOpen modal={false}>
            <DialogTrigger>Confirm</DialogTrigger>
            <DialogContent aria-label="Confirm">
              <DialogTitle>Confirm</DialogTitle>
            </DialogContent>
          </Dialog>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

test("a nested dialog unmounted while open takes data-nested-open off its parent", async () => {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () => root!.render(<Wizard />))
  await settle()
  expect(outer().hasAttribute("data-nested-open")).toBe(false)

  await React.act(async () => step(2))
  await settle()
  expect(outer().hasAttribute("data-nested-open")).toBe(true)
  expect(outer().style.getPropertyValue("--dialog-stack")).toBe("1")

  await React.act(async () => step(3))
  await settle()
  expect(document.querySelector('[aria-label="Confirm"]')).toBeNull()
  expect(outer().hasAttribute("data-nested-open")).toBe(false)
  expect(outer().style.getPropertyValue("--dialog-stack")).toBe("0")
})

// Both mounted open in one commit: the inner one shows again once the outer
// one has, so it lands above it and nests under it.
test("nested dialogs mounted open together nest, and the inner one leaves on unmount", async () => {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () => root!.render(<Wizard start={2} />))
  await settle()
  expect(outer().hasAttribute("data-nested-open")).toBe(true)

  await React.act(async () => step(3))
  await settle()
  expect(outer().hasAttribute("data-nested-open")).toBe(false)
})
