// @vitest-environment jsdom
import { beforeAll, expect, test } from "vitest"
import { createAgent } from "../src/agent"
import { elementOf } from "../src/observe"
import { defineTriggerMenuElements } from "../src/trigger-menu"

const wait = () => new Promise((resolve) => setTimeout(resolve, 20))

beforeAll(() => {
  Element.prototype.getAnimations ??= () => []
  defineTriggerMenuElements()
})

test("elementOf finds a trigger menu's input when its triggers carry the items", async () => {
  const agent = createAgent()
  document.body.innerHTML = `
    <ui-trigger-menu>
      <ui-trigger-menu-input>
        <textarea aria-label="Message"></textarea>
      </ui-trigger-menu-input>
      <ui-trigger-menu-status></ui-trigger-menu-status>
      <ui-trigger-menu-content>
        <ui-trigger-menu-empty>No one found</ui-trigger-menu-empty>
        <ui-trigger-menu-list></ui-trigger-menu-list>
      </ui-trigger-menu-content>
    </ui-trigger-menu>`
  document.querySelector("ui-trigger-menu")!.triggers = [
    {
      char: "@",
      items: [
        { value: "hollis", label: "Hollis Grant" },
        { value: "ines", label: "Inès Moreau" },
      ],
    },
  ]
  await wait()
  const menu = agent
    .snapshot()
    .find((component) => component.component === "trigger-menu")!
  expect(elementOf(menu.ref)).toBe(document.querySelector("textarea"))
  document.body.replaceChildren()
})
