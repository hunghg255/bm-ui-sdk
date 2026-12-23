// @vitest-environment jsdom
import { setFlagsFromString } from "node:v8"
import { runInNewContext } from "node:vm"
import { expect, test } from "vitest"
import { toastRegion } from "../src/components/toast/toast"
import { createToaster } from "../src/components/toast/toaster"
import { bind } from "../src/foundation/kernel/part"
import { createOverlays } from "../src/page/overlays/overlays"

setFlagsFromString("--expose-gc")
const gc = runInNewContext("gc") as () => void
const task = () => new Promise((resolve) => setTimeout(resolve))

// The region lives as long as the app, while the page focus came from leaves.
test("a toast region lets go of the page focus came from", async () => {
  const toaster = createToaster({ overlays: createOverlays() })
  const instance = toastRegion({ id: "toasts", toaster })
  const region = document.body.appendChild(document.createElement("div"))
  const unbind = bind(instance.part("region"), region)
  const inside = region.appendChild(document.createElement("button"))
  const visit = () => {
    const page = document.createElement("table")
    const button = page
      .insertRow()
      .insertCell()
      .appendChild(document.createElement("button"))
    document.body.append(page)
    button.focus()
    inside.focus()
    expect(instance.get().focused).toBe(true)
    page.remove()
    return new WeakRef(page)
  }
  const page = visit()
  inside.blur()
  // jsdom keeps the last focus event, with where focus came from, and the last
  // element that matched this.
  inside.focus()
  inside.matches(":focus-visible")
  await task()
  gc()
  await task()
  gc()
  expect(page.deref()).toBeUndefined()
  unbind()
  region.remove()
  instance.destroy()
})
