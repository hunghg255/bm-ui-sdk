// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import { createAgent } from "../src/agent"
import {
  type TextEditorAdapter,
  TriggerMenu,
  TriggerMenuInput,
  TriggerMenuStatus,
  textFieldAdapter,
} from "../src/trigger-menu"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

let root: Root | undefined
afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

function Connected() {
  const [editor, setEditor] = React.useState<TextEditorAdapter>()
  return (
    <TriggerMenu editor={editor} triggers={[{ char: "@", items: [] }]}>
      <textarea
        aria-label="Message"
        readOnly
        defaultValue="Hi "
        ref={(field) => {
          if (field && editor?.element !== field) {
            setEditor(textFieldAdapter(field))
          }
        }}
      />
      <TriggerMenuStatus />
    </TriggerMenu>
  )
}

const views = {
  "a read-only TriggerMenuInput": (
    <TriggerMenu triggers={[{ char: "@", items: [] }]}>
      <TriggerMenuInput aria-label="Message" readOnly defaultValue="Hi " />
    </TriggerMenu>
  ),
  "a read-only field connected through its editor": <Connected />,
}

test.each(
  Object.entries(views).flatMap(([name, view]) => [
    { action: "setOpen", args: [true], name, view },
    { action: "insert", args: ["Hello"], name, view },
  ])
)(
  "an agent's $action leaves $name as it is",
  async ({ action, args, view }) => {
    root = createRoot(document.body.appendChild(document.createElement("div")))
    await React.act(async () => root!.render(view))
    const field = document.querySelector("textarea")!
    field.focus()
    const agent = createAgent()
    const menu = agent
      .snapshot()
      .find((entry) => entry.component === "trigger-menu")
    let ok: boolean | undefined
    await React.act(async () => {
      ok = (await agent.act({ steps: [{ ref: menu!.ref, action, args }] })).ok
    })
    expect({ ok, value: field.value, disabled: menu!.disabled }).toEqual({
      ok: false,
      value: "Hi ",
      disabled: true,
    })
  }
)

function RichText({ editable }: { editable: boolean }) {
  const [editor, setEditor] = React.useState<TextEditorAdapter>()
  return (
    <TriggerMenu editor={editor} triggers={[{ char: "@", items: [] }]}>
      <div
        aria-label="Notes"
        contentEditable={editable}
        suppressContentEditableWarning
        ref={(element) => {
          if (element && editor?.element !== element) {
            setEditor({
              element,
              textBefore: () => ({ text: "", offset: 0 }),
              selection: () => ({ start: 0, end: 0 }),
              rectAt: () => null,
              replace: () => {
                element.textContent += "!"
              },
              subscribe: () => () => {},
              composing: () => false,
            })
          }
        }}
      />
      <TriggerMenuStatus />
    </TriggerMenu>
  )
}

test.each([
  [false, true],
  [true, undefined],
])(
  "a trigger menu on an editor with contenteditable=%s reads disabled: %s",
  async (editable, disabled) => {
    root = createRoot(document.body.appendChild(document.createElement("div")))
    await React.act(async () => root!.render(<RichText editable={editable} />))
    const menu = createAgent()
      .snapshot()
      .find((entry) => entry.component === "trigger-menu")
    expect(menu?.disabled).toBe(disabled)
  }
)
