// A read-only part rendered on the server still writes `readonly`.
import { render } from "svelte/server"
import { expect, test } from "vitest"
import App from "./apps/read-only-again-app.svelte"

test("a read-only OTP input and number input render readonly on the server", () => {
  const { body } = render(App, { props: { readOnly: true } })
  const fields = body.match(/<input[^>]*data-slot="[^"]*-control"[^>]*>/g)
  expect(fields?.map((tag) => tag.includes(' readonly=""'))).toEqual([
    true,
    true,
  ])
})
