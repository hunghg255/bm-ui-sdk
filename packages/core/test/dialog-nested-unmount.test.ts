// @vitest-environment jsdom
// A nested dialog leaves its parent's stack however it goes: closed, or
// unmounted while open. Reopened while it animates out, it joins again.
import { afterEach, expect, test } from "vitest"
import { dialog } from "../src/components/dialog/dialog"
import { mount } from "../src/testing/mount"

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as never

const unmounts: (() => void)[] = []
afterEach(() => {
  unmounts.splice(0).forEach((unmount) => unmount())
  document.body.replaceChildren()
})

const markup = (name: string) =>
  `<div><trigger>Open ${name}</trigger><content><p>${name}</p></content></div>`

function nested() {
  const outer = mount(dialog, { modal: false }, markup("outer"))
  unmounts.push(outer.unmount)
  outer.api.open()
  const inner = mount(dialog, { modal: false }, markup("inner"))
  // Rendered inside the outer dialog's content, as a framework renders it.
  outer.part("content")!.append(inner.root.parentElement!)
  const nestedOpen = () =>
    outer.part("content")!.hasAttribute("data-nested-open")
  return { outer, inner, nestedOpen }
}

test("closing a nested dialog takes it off its parent's stack", async () => {
  const { outer, inner, nestedOpen } = nested()
  unmounts.push(inner.unmount)
  inner.api.open()
  await inner.settle()
  expect(outer.state.stack).toBe(1)
  expect(nestedOpen()).toBe(true)
  inner.api.close()
  await inner.settle()
  expect(outer.state.stack).toBe(0)
  expect(nestedOpen()).toBe(false)
})

test("a nested dialog unmounted while open takes itself off its parent's stack", async () => {
  const { outer, inner, nestedOpen } = nested()
  inner.api.open()
  await inner.settle()
  expect(outer.state.stack).toBe(1)
  inner.unmount()
  await outer.settle()
  expect(outer.state.open).toBe(true)
  expect(outer.state.stack).toBe(0)
  expect(nestedOpen()).toBe(false)
  // Closing the parent later has no child left to close.
  outer.api.close()
  await outer.settle()
  expect(outer.state.open).toBe(false)
})

test("a nested dialog reopened while it animates out joins its parent's stack again", async () => {
  const { outer, inner, nestedOpen } = nested()
  unmounts.push(inner.unmount)
  inner.api.open()
  await inner.settle()
  // An exit animation that is still running, so the close leaves it mounted.
  inner.part("content")!.getAnimations = () =>
    [{ finished: new Promise(() => {}), timeline: null, effect: null }] as never
  inner.api.close()
  expect(outer.state.stack).toBe(0)
  expect(inner.state.mounted).toBe(true)
  inner.api.open()
  await inner.settle()
  expect(outer.state.stack).toBe(1)
  expect(nestedOpen()).toBe(true)
  // And unmounted now, it still leaves.
  inner.unmount()
  await outer.settle()
  expect(outer.state.stack).toBe(0)
  expect(nestedOpen()).toBe(false)
})
