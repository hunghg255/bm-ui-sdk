// @vitest-environment node
import { renderToString } from "@vue/server-renderer"
import { expect, test } from "vitest"
import { createSSRApp, h } from "vue"
import { CheckboxGroup } from "../src/checkbox"

test("a group given `allValues` renders its value in that order on the server", async () => {
  const html = await renderToString(
    createSSRApp(() =>
      h(
        CheckboxGroup,
        {
          "aria-label": "Letters",
          allValues: ["a", "b"],
          modelValue: ["b", "a"],
        },
        ({ state }: { state: { value: string[] } }) => state.value.join(" ")
      )
    )
  )
  expect(html).toMatch(/>a b</)
})
