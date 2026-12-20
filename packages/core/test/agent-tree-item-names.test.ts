// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { tree } from "../src/components/tree/tree"
import { waterfall } from "../src/components/waterfall/waterfall"
import { bind } from "../src/foundation/kernel/part"
import { createAgent } from "../src/page/agent/agent"

let cleanups: (() => void)[] = []

afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.innerHTML = ""
})

function mount(root: Parameters<typeof bind>[0], destroy: () => void) {
  const el = document.body.appendChild(document.createElement("div"))
  el.setAttribute("aria-label", "Files")
  cleanups.push(bind(root, el), destroy)
}

function mountTree() {
  const instance = tree({
    id: "files",
    checkable: true,
    items: [
      {
        value: "src",
        label: "Source",
        children: [{ value: "page", label: "Page" }],
      },
      { value: "readme", label: "Readme" },
    ],
  })
  mount(instance.part("root"), () => instance.destroy())
  return instance
}

function mountWaterfall() {
  const instance = waterfall({
    id: "trace",
    items: [
      {
        value: "src",
        label: "Source",
        start: 0,
        duration: 900,
        children: [{ value: "page", label: "Page", start: 0, duration: 240 }],
      },
    ],
  })
  mount(instance.part("root"), () => instance.destroy())
  return instance
}

const run = (action: string, value: unknown) =>
  createAgent().act({ steps: [{ ref: "Files", action, args: [value] }] })

test.each([
  ["tree", "setExpanded", "expanded"],
  ["tree", "setChecked", "checked"],
  ["waterfall", "setExpanded", "expanded"],
] as const)("%s %s takes an item's label", async (kind, action, key) => {
  for (const value of ["Source", ["Source"]]) {
    const instance = kind === "tree" ? mountTree() : mountWaterfall()
    expect((await run(action, value)).ok).toBe(true)
    expect((instance.get() as Record<string, unknown>)[key]).toEqual(["src"])
    cleanups.forEach((cleanup) => cleanup())
    cleanups = []
  }
})

test.each([
  ["tree", "setExpanded", "expanded"],
  ["tree", "setChecked", "checked"],
  ["waterfall", "setExpanded", "expanded"],
] as const)("%s %s refuses a name no item has", async (kind, action, key) => {
  const instance = kind === "tree" ? mountTree() : mountWaterfall()
  const outcome = await run(action, ["nope"])
  expect(outcome.ok).toBe(false)
  expect(outcome.error?.message).toMatch(/No item "nope" in Files/)
  expect((instance.get() as Record<string, unknown>)[key]).toEqual([])
})

test.each([
  ["tree", "readme"],
  ["waterfall", "page"],
] as const)(
  "%s setExpanded refuses an item with no children, as expand does",
  async (kind, leaf) => {
    const instance = kind === "tree" ? mountTree() : mountWaterfall()
    expect((await run("expand", leaf)).ok).toBe(false)
    const outcome = await run("setExpanded", ["src", leaf])
    expect(outcome.ok).toBe(false)
    expect(outcome.error?.message).toMatch(
      new RegExp(`takes items with children, and "${leaf}" has none\\.$`)
    )
    expect(instance.get().expanded).toEqual([])
  }
)

test("a set keeps a name it already holds that no item has now", async () => {
  const instance = tree({
    id: "files",
    checkable: true,
    defaultChecked: ["gone"],
    items: [{ value: "readme", label: "Readme" }],
  })
  mount(instance.part("root"), () => instance.destroy())
  const outcome = await run("setChecked", ["gone", "Readme"])
  expect(outcome.ok).toBe(true)
  expect(instance.get().checked).toEqual(["gone", "readme"])
})

test.each([
  ["setChecked", [["gone"]], [["never"]]],
  ["setValue", ["gone"], ["never"]],
] as const)(
  "a secret tree's %s answers a name it holds as one it doesn't",
  async (action, held, unheld) => {
    const instance = tree({
      id: "files",
      checkable: true,
      defaultChecked: ["gone"],
      defaultValue: "gone",
      items: [{ value: "readme", label: "Readme" }],
    })
    const el = document.body.appendChild(document.createElement("div"))
    el.setAttribute("aria-label", "Files")
    el.setAttribute("data-agent-secret", "")
    cleanups.push(bind(instance.part("root"), el), () => instance.destroy())
    const agent = createAgent({ allow: () => false })
    const outcomes = await Promise.all(
      [held, unheld].map((args) =>
        agent.act({
          steps: [{ ref: "Files", action, args: [...args] }],
        })
      )
    )
    const messages = outcomes.map((outcome) =>
      outcome.error?.message.replace(/"(gone|never)"/, '"?"')
    )
    expect(messages[0]).toBe(messages[1])
    expect(instance.get().checked).toEqual(["gone"])
    expect(instance.get().value).toBe("gone")
  }
)
