// @vitest-environment jsdom
// Vue tracks an object changed in place, like `crop.x = 0.3` on a `reactive`
// crop, so a component given it follows from its first render on.
import { afterEach, expect, test } from "vitest"
import {
  createApp,
  defineComponent,
  h,
  nextTick,
  reactive,
  type App,
} from "vue"
import { imageCropper } from "@ui-sdk/core/image-cropper"
import { usePrimitive } from "../src/use-primitive"

let app: App | undefined
afterEach(() => {
  app?.unmount()
  app = undefined
  document.body.replaceChildren()
})

test("a crop changed in place reaches the cropper", async () => {
  const crop = reactive({ x: 0.1, y: 0.1, width: 0.5, height: 0.5 })
  let shown = () => crop.x
  app = createApp(
    defineComponent({
      setup() {
        const { instance } = usePrimitive(imageCropper, () => ({
          src: "a.png",
          crop,
        }))
        shown = () => instance.get().crop.x
        return () => h("div")
      },
    })
  )
  app.mount(document.body.appendChild(document.createElement("div")))
  await nextTick()
  expect(shown()).toBe(0.1)

  crop.x = 0.3
  await nextTick()
  expect(shown()).toBe(0.3)
})
