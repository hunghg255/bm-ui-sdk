// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import { createAgent } from "../src/agent"
import { Input } from "../src/input"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

let root: Root | undefined
afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

const views = {
  "readOnly on its render element": (
    <Input
      aria-label="Email"
      defaultValue="a@b.co"
      render={<input readOnly />}
    />
  ),
  "readonly set through a ref": (
    <Input
      aria-label="Email"
      defaultValue="a@b.co"
      ref={(el: HTMLInputElement | null) => el?.setAttribute("readonly", "")}
    />
  ),
}

test.each(
  Object.entries(views).flatMap(([name, view]) => [
    { action: "setValue", args: ["x@y.co"], name, view },
    { action: "clear", args: [], name, view },
  ])
)(
  "an agent's $action leaves an Input with $name as it is",
  async ({ action, args, view }) => {
    root = createRoot(document.body.appendChild(document.createElement("div")))
    await React.act(async () => root!.render(view))
    let ok: boolean | undefined
    await React.act(async () => {
      ok = (
        await createAgent().act({ steps: [{ ref: "Email", action, args }] })
      ).ok
    })
    expect(ok).toBe(false)
    expect(document.querySelector("input")!.value).toBe("a@b.co")
  }
)

test("an agent still types in an Input that isn't read-only", async () => {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () =>
    root!.render(<Input aria-label="Email" defaultValue="a@b.co" />)
  )
  let ok: boolean | undefined
  await React.act(async () => {
    ok = (
      await createAgent().act({
        steps: [{ ref: "Email", action: "setValue", args: ["x@y.co"] }],
      })
    ).ok
  })
  expect(ok).toBe(true)
  expect(document.querySelector("input")!.value).toBe("x@y.co")
})
