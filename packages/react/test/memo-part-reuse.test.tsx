// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import { definePrimitive } from "@ui-sdk/core"
import { usePart, usePrimitive, type PrimitiveHandle } from "../src/primitive"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

type Options = { selected?: string }

const list = definePrimitive({
  name: "memo-reuse-list",
  options: { selected: "string" },
  state: (options: Options) => ({
    selected: options.selected ?? "",
    tone: "light",
  }),
  sync: (options: Options) => ({ selected: options.selected ?? "" }),
  api: ({ store }) => ({
    setTone: (tone: string) => store.set({ tone }),
  }),
  slots: (slot) => ({
    root: slot({}),
    item: slot<{ value: string }, { tone: string }>({
      props: { value: "string" },
      state: (state) => ({ tone: state.tone }),
      attrs: (state, { props }) => ({
        "data-selected": state.selected === props.value ? "" : undefined,
      }),
    }),
  }),
})

const values = Array.from({ length: 20 }, (_, index) => `item-${index}`)
const renders = new Map<string, number>()
const classNames = new Map(
  values.map((value) => [
    value,
    (state: { tone: string }) => {
      renders.set(value, (renders.get(value) ?? 0) + 1)
      return state.tone
    },
  ])
)

let root: Root | undefined
let handle: PrimitiveHandle<typeof list> | undefined

const Item = React.memo(function Item({ value }: { value: string }) {
  return usePart(
    list,
    "item",
    { value },
    { className: classNames.get(value) },
    "li"
  )
})

function List({ selected }: { selected: string }) {
  handle = usePrimitive(list, { selected })
  return usePart(
    handle,
    "root",
    {},
    {
      children: values.map((value) => <Item key={value} value={value} />),
    },
    "ul"
  )
}

afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  renders.clear()
  document.body.replaceChildren()
})

const item = (value: string) =>
  [...document.querySelectorAll("li")][values.indexOf(value)]!

test("a changed option renders only the memoized parts whose attributes changed", async () => {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () => root!.render(<List selected="item-1" />))
  renders.clear()
  await React.act(async () => root!.render(<List selected="item-2" />))
  expect([...renders.keys()].sort()).toEqual(["item-1", "item-2"])
  expect(item("item-1").hasAttribute("data-selected")).toBe(false)
  expect(item("item-2").hasAttribute("data-selected")).toBe(true)
})

test("a memoized part whose className reads state renders again when only that state changes", async () => {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () => root!.render(<List selected="item-1" />))
  await React.act(async () => handle!.api.setTone("dark"))
  expect(item("item-3").className).toBe("dark")
  await React.act(async () => root!.render(<List selected="item-2" />))
  expect(item("item-3").className).toBe("dark")
  await React.act(async () => handle!.api.setTone("light"))
  expect(item("item-3").className).toBe("light")
})

test("under StrictMode, a changed option still renders only the parts whose attributes changed", async () => {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  const strict = (selected: string) => (
    <React.StrictMode>
      <List selected={selected} />
    </React.StrictMode>
  )
  await React.act(async () => root!.render(strict("item-1")))
  renders.clear()
  await React.act(async () => root!.render(strict("item-2")))
  expect([...renders.keys()].sort()).toEqual(["item-1", "item-2"])
  expect(item("item-2").hasAttribute("data-selected")).toBe(true)
})

test("a part given another tag renders that tag", async () => {
  function Tagged({ tag }: { tag: "li" | "div" }) {
    return usePart(list, "item", { value: "item-0" }, {}, tag)
  }
  function Root({ tag }: { tag: "li" | "div" }) {
    handle = usePrimitive(list, {})
    return usePart(handle, "root", {}, { children: <Tagged tag={tag} /> }, "ul")
  }
  const container = document.body.appendChild(document.createElement("div"))
  root = createRoot(container)
  await React.act(async () => root!.render(<Root tag="li" />))
  await React.act(async () => root!.render(<Root tag="div" />))
  expect(container.querySelector("ul")!.firstElementChild!.tagName).toBe("DIV")
})
