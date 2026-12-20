// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import { createAgent } from "../src/agent"
import { Checkbox, CheckboxGroup } from "../src/checkbox"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

let root: Root | undefined
afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

async function channels() {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () =>
    root!.render(
      <CheckboxGroup
        aria-label="Channels"
        defaultValue={["email"]}
        allValues={["email", "push"]}
      >
        <Checkbox value="email" aria-label="Email" />
        <Checkbox value="push" aria-label="Push" />
      </CheckboxGroup>
    )
  )
  const agent = createAgent()
  const set = (value: string[]) =>
    agent.act({
      steps: [{ ref: "Channels", action: "setValue", args: [value] }],
    })
  const group = () =>
    agent
      .snapshot()
      .find((entry) => entry.label === "Channels" && !entry.offPage)
  const checked = () =>
    [...document.querySelectorAll('[role="checkbox"]')].map((box) =>
      box.getAttribute("aria-checked")
    )
  return { set, group, checked }
}

test("an agent's setValue on a checkbox group takes a checkbox's label", async () => {
  const { set, group, checked } = await channels()
  expect(group()?.items).toEqual([
    { value: "email", label: "Email" },
    { value: "push", label: "Push" },
  ])
  expect(await set(["Email", "Push"])).toMatchObject({ ok: true })
  expect(group()?.value).toEqual(["email", "push"])
  expect(checked()).toEqual(["true", "true"])
})

test("an agent's setValue on a checkbox group refuses a value none of its checkboxes has", async () => {
  const { set, group, checked } = await channels()
  const result = await set(["pigeon"])
  expect(result.ok).toBe(false)
  expect(result.error?.message).toMatch(/^No item "pigeon" in Channels/)
  expect(group()?.value).toEqual(["email"])
  expect(checked()).toEqual(["true", "false"])
})

test("a checkbox group's items keep what data-agent-hidden marks from the agent", async () => {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () =>
    root!.render(
      <CheckboxGroup
        aria-label="Accounts"
        allValues={["main", "team", "vault"]}
      >
        <label>
          <Checkbox value="main" />
          Main <span data-agent-hidden>4111 0000</span>
        </label>
        <span id="team-name" data-agent-hidden>
          Payroll 2210
        </span>
        <Checkbox value="team" aria-labelledby="team-name" aria-label="Team" />
        <div data-agent-hidden>
          <Checkbox value="vault" aria-label="Vault 9931" />
        </div>
      </CheckboxGroup>
    )
  )
  const agent = createAgent()
  const group = agent
    .snapshot()
    .find((entry) => entry.label === "Accounts" && !entry.offPage)
  expect(group?.items).toEqual([
    { value: "main", label: "Main" },
    { value: "team", label: "Team" },
  ])
  expect(JSON.stringify(agent.snapshot())).not.toMatch(/4111|2210|9931/)
  const result = await agent.act({
    steps: [{ ref: "Accounts", action: "setValue", args: [["vault"]] }],
  })
  expect(result.ok).toBe(false)
  expect(
    document
      .querySelector('[data-agent-hidden] [role="checkbox"]')
      ?.getAttribute("aria-checked")
  ).toBe("false")
})

test.each([
  ["the hidden attribute", { hidden: true }],
  ["aria-hidden", { "aria-hidden": true }],
  ["display: none", { style: { display: "none" } }],
  ["visibility: hidden", { style: { visibility: "hidden" } }],
  ["inert", { inert: true }],
] as const)(
  "a checkbox group's items leave out a checkbox hidden by %s",
  async (_, hiddenBy) => {
    const checkVisibility = HTMLElement.prototype.checkVisibility
    HTMLElement.prototype.checkVisibility = function (this: HTMLElement) {
      for (let el: HTMLElement | null = this; el; el = el.parentElement) {
        if (
          el.hidden ||
          el.style.display === "none" ||
          el.style.visibility === "hidden"
        ) {
          return false
        }
      }
      return true
    }
    try {
      root = createRoot(
        document.body.appendChild(document.createElement("div"))
      )
      await React.act(async () =>
        root!.render(
          <CheckboxGroup aria-label="Accounts" allValues={["main", "vault"]}>
            <Checkbox value="main" aria-label="Main" />
            <div {...hiddenBy}>
              <Checkbox value="vault" aria-label="Vault 9931" />
            </div>
          </CheckboxGroup>
        )
      )
      const agent = createAgent()
      const group = agent
        .snapshot()
        .find((entry) => entry.label === "Accounts" && !entry.offPage)
      expect(group?.items).toEqual([{ value: "main", label: "Main" }])
      expect(JSON.stringify(group)).not.toMatch(/vault|9931/)
      const result = await agent.act({
        steps: [{ ref: "Accounts", action: "setValue", args: [["vault"]] }],
      })
      expect(result.ok).toBe(false)
    } finally {
      HTMLElement.prototype.checkVisibility = checkVisibility
    }
  }
)
