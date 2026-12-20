import type { Page } from "@playwright/test"
import { sharedFixtures } from "../fixture-files"
import { expect, test } from "../fixtures"

// What an agent reads from a page is what it sends back: a label names its
// component, and a listed item is one it takes. And a page reads the same in
// every framework, so this checks each page the frameworks share, as each renders it.

// Pages that don't read as React's does yet, and where.
const differs: Record<string, string[]> = {
  // The web fixtures leave out one of React's menus, and what a render function draws.
  "dialog-patterns": ["web"],
  "menu-cases": ["web"],
  "forms-render": ["web"],
  "listbox-render": ["web"],
  // A menu that rows share reads the row of whichever trigger it met first.
  alignment: ["web"],
  // A link without a value gets a generated one, which each framework makes its own way.
  "navigation-menu": ["vue", "web", "svelte", "solid"],
}

type Listed = {
  ref: string
  component: string
  label?: string
  section?: string
  disabled?: boolean
  offPage?: boolean
  source?: string
  actions: string[]
  items?: { value: string; label: string }[]
}
type Bridge = {
  __agent: {
    snapshot: () => Listed[]
    act: (call: {
      steps: { ref: string; action: string; args: unknown[] }[]
    }) => Promise<{
      ok: boolean
      steps: { ref: string }[]
      error?: { message: string }
    }>
  }
}

// The page as the agent lists it, without what differs by design: refs count
// up as components bind, and only development builds of some frameworks say
// where a component is written. Sorted, since frameworks bind in their own order.
const view = (page: Page) =>
  page.evaluate(() =>
    (window as unknown as Bridge).__agent
      .snapshot()
      .map(({ ref: _ref, source: _source, ...entry }) => JSON.stringify(entry))
      .sort()
      .map((entry) => JSON.parse(entry) as unknown)
  )

// The labelled components a step by name doesn't land on, with what the agent
// was told. A refusal that names the component did land: it's one of two the
// label fits, or holds a value the agent can't read.
const unreached = (page: Page) =>
  page.evaluate(async () => {
    const agent = (window as unknown as Bridge).__agent
    const missed: { label: string; told: string }[] = []
    for (const { ref, label, section, offPage } of agent.snapshot()) {
      if (!label || offPage) {
        continue
      }
      const name = section ? `${section} > ${label}` : label
      const outcome = await agent.act({
        steps: [{ ref: name, action: "expect", args: [label] }],
      })
      const told = outcome.ok
        ? outcome.steps[0].ref
        : (outcome.error?.message ?? "")
      if (!new RegExp(`\\b${ref}\\b`).test(told)) {
        missed.push({ label: name, told })
      }
    }
    return missed
  })

// The listed items a component doesn't take by their label, with why. An item
// that is disabled now is refused as one.
const untaken = (page: Page) =>
  page.evaluate(async () => {
    const agent = (window as unknown as Bridge).__agent
    const refused: { item: string; told: string }[] = []
    for (const entry of agent.snapshot()) {
      if (
        entry.offPage ||
        entry.disabled ||
        !entry.actions.includes("setValue")
      ) {
        continue
      }
      for (const item of entry.items ?? []) {
        const outcome = await agent.act({
          steps: [{ ref: entry.ref, action: "setValue", args: [item.label] }],
        })
        const told = outcome.error?.message ?? ""
        if (!outcome.ok && !told.endsWith("is disabled now.")) {
          refused.push({
            item: `${item.label} in ${entry.label ?? entry.component}`,
            told,
          })
        }
      }
    }
    return refused
  })

for (const fixture of sharedFixtures()) {
  test(`an agent reaches what ${fixture} lists by name, and reads the page React renders`, async ({
    page,
    open,
    framework,
  }) => {
    await open(fixture, { agent: "" })
    if (framework !== "react" && !differs[fixture]?.includes(framework)) {
      const react = await page.context().newPage()
      await react.goto(
        `/?${new URLSearchParams({ fixture, framework: "react", agent: "" })}`
      )
      await react.locator("body[data-mounted]").waitFor({ state: "attached" })
      await expect
        .soft(async () => expect(await view(page)).toEqual(await view(react)))
        .toPass({ timeout: 5_000 })
      await react.close()
    }
    expect.soft(await unreached(page), "labels that miss").toEqual([])
    expect.soft(await untaken(page), "items not taken").toEqual([])
  })
}
