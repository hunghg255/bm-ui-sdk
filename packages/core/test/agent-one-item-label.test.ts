// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { accordion } from "../src/components/accordion/accordion"
import { tree } from "../src/components/tree/tree"
import { bind } from "../src/foundation/kernel/part"
import { createAgent } from "../src/page/agent/agent"

let cleanups: (() => void)[] = []

afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.innerHTML = ""
})

test("a tree that shows one item is named by its own label", () => {
  const files = tree({ id: "files" })
  const root = document.body.appendChild(document.createElement("ul"))
  root.setAttribute("aria-label", "Files")
  const item = root.appendChild(document.createElement("li"))
  const label = item.appendChild(document.createElement("span"))
  label.textContent = "Source"
  cleanups.push(
    bind(files.part("root"), root),
    bind(files.part("item", { value: "src" }), item),
    bind(files.part("label", { value: "src" }), label),
    () => files.destroy()
  )
  expect(createAgent().snapshot()[0].label).toBe("Files")
})

test("an accordion with one section is named by its own label", () => {
  const faq = accordion({ id: "faq" })
  const root = document.body.appendChild(document.createElement("div"))
  root.setAttribute("aria-label", "Questions")
  const item = root.appendChild(document.createElement("div"))
  const trigger = item.appendChild(document.createElement("button"))
  trigger.textContent = "Shipping"
  cleanups.push(
    bind(faq.part("root"), root),
    bind(faq.part("item", { value: "shipping" }), item),
    bind(faq.part("trigger", { value: "shipping" }), trigger),
    () => faq.destroy()
  )
  expect(createAgent().snapshot()[0].label).toBe("Questions")
})
