// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { listbox } from "../src/components/listbox/listbox-root"
import { attrs, bind } from "../src/foundation/kernel/part"
import { applyAttrs } from "../src/foundation/kernel/live"

afterEach(() => document.body.replaceChildren())
const tick = () => new Promise((resolve) => setTimeout(resolve))

test("Shift+Space after the anchor option left selects from the focused option", async () => {
  const instance = listbox({ id: "l", multiple: true })
  const root = document.body.appendChild(document.createElement("div"))
  applyAttrs(root, attrs(instance.part("root", {})))
  const unbinds: (() => void)[] = [bind(instance.part("root", {}), root)]
  const els: Record<string, HTMLElement> = {}
  const leave: Record<string, () => void> = {}
  for (const v of ["a", "b", "c"]) {
    const part = instance.part("item", { id: v, value: v })
    const el = (els[v] = root.appendChild(document.createElement("div")))
    el.textContent = v
    const update = () => applyAttrs(el, attrs(part))
    update()
    unbinds.push(instance.subscribe(update))
    leave[v] = bind(part, el)
  }
  await tick()
  els.a.click() // manual activation: toggles "a" and anchors there
  await tick()
  expect(instance.get().value).toEqual(["a"])
  // "a" leaves the list (filtered out / deleted); its value stays selected
  leave.a()
  els.a.remove()
  await tick()
  els.c.focus()
  await tick()
  const space = (init: KeyboardEventInit) =>
    document.activeElement!.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: " ",
        bubbles: true,
        cancelable: true,
        ...init,
      })
    )
  space({ shiftKey: true })
  await tick()
  expect(instance.get().value).toContain("c")
  unbinds.forEach((u) => u())
})

test("Shift+Space with the anchor still present selects the range", async () => {
  const instance = listbox({ id: "l", multiple: true })
  const root = document.body.appendChild(document.createElement("div"))
  applyAttrs(root, attrs(instance.part("root", {})))
  const unbinds: (() => void)[] = [bind(instance.part("root", {}), root)]
  const els: Record<string, HTMLElement> = {}
  const leave: Record<string, () => void> = {}
  for (const v of ["a", "b", "c"]) {
    const part = instance.part("item", { id: v, value: v })
    const el = (els[v] = root.appendChild(document.createElement("div")))
    el.textContent = v
    const update = () => applyAttrs(el, attrs(part))
    update()
    unbinds.push(instance.subscribe(update))
    leave[v] = bind(part, el)
  }
  await tick()
  els.a.click() // manual activation: toggles "a" and anchors there
  await tick()
  expect(instance.get().value).toEqual(["a"])
  // "a" leaves the list (filtered out / deleted); its value stays selected
  await tick()
  els.c.focus()
  await tick()
  const space = (init: KeyboardEventInit) =>
    document.activeElement!.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: " ",
        bubbles: true,
        cancelable: true,
        ...init,
      })
    )
  space({ shiftKey: true })
  await tick()
  expect(instance.get().value).toEqual(["a", "b", "c"])
  unbinds.forEach((u) => u())
})
