// @vitest-environment jsdom
import { setFlagsFromString } from "node:v8"
import { runInNewContext } from "node:vm"
import { expect, test } from "vitest"
import { popover } from "../src/components/popover/popover"
import { bind } from "../src/foundation/kernel/part"

setFlagsFromString("--expose-gc")
const gc = runInNewContext("gc") as () => void
const task = () => new Promise((resolve) => setTimeout(resolve))

// A table whose row button opens a popover that outlives the table, like one
// the app keeps mounted while pages change.
test.each([
  ["a focused trigger", true, true],
  ["a trigger without focus", false, true],
  ["what had focus, with no trigger", true, false],
])("a closed popover lets go of %s", async (_, focused, triggered) => {
  const instance = popover({ id: "row-actions" })
  const mount = () => {
    const table = document.createElement("table")
    const cell = table.insertRow().insertCell()
    const button = cell.appendChild(document.createElement("button"))
    document.body.append(table)
    const unbind = triggered ? bind(instance.part("trigger"), button) : () => {}
    if (focused) {
      button.focus()
    }
    return { table, button, unbind }
  }
  let page: ReturnType<typeof mount> | undefined = mount()
  const content = Object.assign(document.createElement("div"), {
    getAnimations: () => [],
  })
  document.body.append(content)
  instance.api.setOpen(true)
  const unbindContent = bind(instance.part("content"), content)
  await task()
  instance.api.setOpen(false)
  await task()
  page.unbind()
  page.table.remove()
  const table = new WeakRef(page.table)
  page = undefined
  unbindContent()
  content.remove()
  // Off the button, as the browser's own focus record can hold it.
  const other = document.body.appendChild(document.createElement("button"))
  other.focus()
  // jsdom keeps the last element that matched it.
  other.matches(":focus-visible")
  await task()
  gc()
  await task()
  gc()
  expect(table.deref()).toBeUndefined()
  other.remove()
  instance.destroy()
})
