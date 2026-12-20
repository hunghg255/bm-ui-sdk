// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { createApp, h, nextTick, ref, type App } from "vue"
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "../src/menu"

Element.prototype.getAnimations ??= () => []

let app: App | undefined

afterEach(() => {
  app?.unmount()
  app = undefined
  document.body.replaceChildren()
})

const item = (name: string) =>
  [...document.querySelectorAll('[role="menuitemradio"]')].find(
    (el) => el.textContent === name
  ) as HTMLElement
const indicator = (name: string) =>
  item(name).querySelector('[data-slot="menu-item-indicator"]')

test("the indicator follows a controlled radio group", async () => {
  const value = ref("a")
  app = createApp({
    render: () =>
      h(Menu, { defaultOpen: true }, () => [
        h(MenuTrigger, null, () => "Options"),
        h(MenuContent, null, () => [
          h(
            MenuRadioGroup,
            {
              value: value.value,
              "onUpdate:value": (next: string) => (value.value = next),
            },
            () => [
              h(MenuRadioItem, { value: "a" }, () => [
                h(MenuItemIndicator),
                "Alpha",
              ]),
              h(MenuRadioItem, { value: "b" }, () => [
                h(MenuItemIndicator),
                "Beta",
              ]),
            ]
          ),
        ]),
      ]),
  })
  app.mount(document.body.appendChild(document.createElement("div")))
  await nextTick()
  await new Promise((resolve) => setTimeout(resolve))
  expect(indicator("Alpha")).not.toBeNull()
  expect(indicator("Beta")).toBeNull()

  item("Beta").click()
  await nextTick()
  await new Promise((resolve) => setTimeout(resolve))
  expect(value.value).toBe("b")
  expect(item("Beta").getAttribute("aria-checked")).toBe("true")
  expect(indicator("Beta")).not.toBeNull()
  expect(indicator("Alpha")).toBeNull()
})

test("the indicator follows a controlled checkbox item", async () => {
  const checked = ref(false)
  app = createApp({
    render: () =>
      h(Menu, { defaultOpen: true }, () => [
        h(MenuTrigger, null, () => "Options"),
        h(MenuContent, null, () => [
          h(
            MenuCheckboxItem,
            {
              value: "bold",
              checked: checked.value,
              "onUpdate:checked": (next: boolean) => (checked.value = next),
            },
            () => [h(MenuItemIndicator), "Bold"]
          ),
        ]),
      ]),
  })
  app.mount(document.body.appendChild(document.createElement("div")))
  await nextTick()
  const bold = () =>
    document.querySelector('[role="menuitemcheckbox"]') as HTMLElement
  expect(bold().querySelector('[data-slot="menu-item-indicator"]')).toBeNull()
  bold().click()
  await nextTick()
  await new Promise((resolve) => setTimeout(resolve))
  expect(checked.value).toBe(true)
  expect(
    bold().querySelector('[data-slot="menu-item-indicator"]')
  ).not.toBeNull()
})
