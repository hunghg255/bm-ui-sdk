// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { button } from "../src/components/button/button"
import { bind } from "../src/foundation/kernel/part"
import { createAgent } from "../src/page/agent/agent"

let cleanups: (() => void)[] = []

afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.innerHTML = ""
})

const regions: [string, (name: string) => HTMLElement][] = [
  [
    "a labelled section",
    (name) => {
      const section = document.createElement("section")
      section.setAttribute("aria-label", name)
      return section
    },
  ],
  [
    "a fieldset with a legend",
    (name) => {
      const fieldset = document.createElement("fieldset")
      fieldset.appendChild(document.createElement("legend")).textContent = name
      return fieldset
    },
  ],
]

test.each(regions)(
  "%s tells two buttons of one name apart",
  async (_, wrap) => {
    const pressed: string[] = []
    for (const name of ["Draft", "Account"]) {
      const region = document.body.appendChild(wrap(name))
      const el = region.appendChild(document.createElement("button"))
      el.textContent = "Delete"
      el.addEventListener("click", () => pressed.push(name))
      const instance = button({ id: `delete-${name}` })
      cleanups.push(bind(instance.part("root"), el), () => instance.destroy())
    }
    const agent = createAgent()
    expect(
      agent
        .snapshot()
        .filter((entry) => entry.label === "Delete")
        .map((entry) => entry.section)
    ).toEqual(["Draft", "Account"])
    const outcome = await agent.act({
      steps: [{ ref: "Account > Delete", action: "press" }],
    })
    expect(outcome.error).toBeUndefined()
    expect(pressed).toEqual(["Account"])
  }
)

// Two buttons of one name, each in a fieldset whose legend `legend` writes.
function twoFieldsets(legend: (el: HTMLElement, name: string) => void) {
  for (const name of ["Draft", "Card 4242"]) {
    const fieldset = document.body.appendChild(
      document.createElement("fieldset")
    )
    legend(fieldset.appendChild(document.createElement("legend")), name)
    const el = fieldset.appendChild(document.createElement("button"))
    el.textContent = "Delete"
    const instance = button({ id: `delete-${name}` })
    cleanups.push(bind(instance.part("root"), el), () => instance.destroy())
  }
  const agent = createAgent()
  const sections = agent
    .snapshot()
    .filter((entry) => entry.label === "Delete")
    .map((entry) => entry.section)
  const found = JSON.stringify(agent.query({ text: "Delete" }))
  return { sections, found }
}

test.each(["data-agent-hidden", "data-agent-secret"])(
  "a legend inside %s names no section",
  (mark) => {
    const { sections, found } = twoFieldsets((legend, name) => {
      legend.textContent = name
      if (name !== "Draft") {
        legend.setAttribute(mark, "")
      }
    })
    expect(sections).toEqual(["Draft", undefined])
    expect(found).not.toContain("4242")
  }
)

test("a legend names its section without its hidden text", () => {
  const { sections, found } = twoFieldsets((legend, name) => {
    legend.textContent = name === "Draft" ? name : "Card "
    if (name !== "Draft") {
      const secret = legend.appendChild(document.createElement("span"))
      secret.setAttribute("data-agent-hidden", "")
      secret.textContent = "4242"
    }
  })
  expect(sections).toEqual(["Draft", "Card"])
  expect(found).not.toContain("4242")
})

test("a legend names its section without its secret text", () => {
  const { sections, found } = twoFieldsets((legend, name) => {
    legend.textContent = name === "Draft" ? name : "Card "
    if (name !== "Draft") {
      const secret = legend.appendChild(document.createElement("span"))
      secret.setAttribute("data-agent-secret", "")
      secret.textContent = "4242"
    }
  })
  expect(sections).toEqual(["Draft", "Card"])
  expect(found).not.toContain("4242")
})

test("a secret element a legend points to names nothing", () => {
  const { sections, found } = twoFieldsets((legend, name) => {
    const namer = document.body.appendChild(document.createElement("span"))
    namer.id = `namer-${name.replace(" ", "-")}`
    namer.textContent = name
    legend.parentElement!.setAttribute("aria-labelledby", namer.id)
    legend.textContent = "Payment"
    if (name !== "Draft") {
      namer.setAttribute("data-agent-secret", "")
    }
  })
  expect(sections).toEqual(["Draft", "Payment"])
  expect(found).not.toContain("4242")
})

test("an element inside a secret region that a fieldset points to names nothing", () => {
  const { sections, found } = twoFieldsets((legend, name) => {
    const region = document.body.appendChild(document.createElement("div"))
    const namer = region.appendChild(document.createElement("h2"))
    namer.id = `namer-${name.replace(" ", "-")}`
    namer.textContent = name
    legend.parentElement!.setAttribute("aria-labelledby", namer.id)
    legend.textContent = "Payment"
    if (name !== "Draft") {
      region.setAttribute("data-agent-secret", "")
    }
  })
  expect(sections).toEqual(["Draft", "Payment"])
  expect(found).not.toContain("4242")
})
