// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "../src/accordion"
import { createAgent } from "../src/agent"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

let root: Root | undefined
afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

function Section({
  value,
  children,
}: {
  value: string
  children: React.ReactNode
}) {
  return (
    <AccordionItem value={value}>
      <AccordionHeader>
        <AccordionTrigger>{value}</AccordionTrigger>
      </AccordionHeader>
      <AccordionPanel>{children}</AccordionPanel>
    </AccordionItem>
  )
}

test("a snapshot lists a nested component after the one around it", async () => {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () =>
    root!.render(
      <Accordion aria-label="Help topics" defaultValue={["Shipping"]}>
        <Section value="Orders">Track an order.</Section>
        <Section value="Shipping">
          <Accordion aria-label="Shipping regions" defaultValue={["Domestic"]}>
            <Section value="Domestic">Two to four days.</Section>
            <Section value="Express">Next day.</Section>
          </Accordion>
        </Section>
        <Section value="Returns">Send it back.</Section>
      </Accordion>
    )
  )
  const snapshot = createAgent().snapshot()
  expect(snapshot.map((entry) => entry.label ?? entry.component)).toEqual([
    "Help topics",
    "Shipping regions",
    "closed",
  ])
  expect(snapshot.at(-1)).toMatchObject({
    closed: ["Orders", "Returns", "Express"],
  })
})
