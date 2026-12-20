// @vitest-environment jsdom
// The first write to an element takes a shorter path. It keeps what the
// element's author gave it, and remembers what it wrote for the writes after.
import { expect, test } from "vitest"
import { applyAttrs, releaseAttrs } from "../src/foundation/kernel/live"

const element = (html: string) => {
  document.body.innerHTML = html
  return document.body.firstElementChild as HTMLElement
}

test("a first write keeps an author's name and replaces a made label", () => {
  const el = element(
    `<div aria-label="Close dialog" aria-labelledby="ui-sdk-old-label"></div>`
  )
  applyAttrs(el, {
    role: "button",
    "aria-label": "Close",
    "aria-labelledby": "ui-sdk-new-label",
  })
  expect(el.getAttribute("aria-label")).toBe("Close dialog")
  expect(el.getAttribute("aria-labelledby")).toBe("ui-sdk-new-label")
  expect(el.getAttribute("role")).toBe("button")
})

test("a first write fills a text field's value, not only its attribute", () => {
  const el = element(`<input />`) as HTMLInputElement
  applyAttrs(el, { value: "Tokyo" })
  expect(el.value).toBe("Tokyo")
  expect(el.getAttribute("value")).toBe("Tokyo")
})

test("what a first write wrote, styles included, goes when a later write drops it", () => {
  const el = element(`<div></div>`)
  applyAttrs(el, { role: "slider", hidden: "", style: "left: 10%; width: 4px" })
  expect(el.style.left).toBe("10%")
  applyAttrs(el, { role: "slider", style: "left: 20%" })
  expect(el.hasAttribute("hidden")).toBe(false)
  expect(el.style.left).toBe("20%")
  expect(el.style.width).toBe("")
})

test("letting go after a first write puts back the author's value it wrote over", () => {
  const el = element(`<div title="Author"></div>`)
  applyAttrs(el, { role: "note", tabindex: "-1" })
  el.setAttribute("tabindex", "0")
  releaseAttrs(el, "render")
  expect(el.getAttribute("title")).toBe("Author")
  expect(el.getAttribute("tabindex")).toBe("0")
  expect(el.hasAttribute("role")).toBe(false)
})
