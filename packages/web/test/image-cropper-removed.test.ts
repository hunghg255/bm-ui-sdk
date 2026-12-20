// @vitest-environment jsdom
import { beforeAll, expect, test } from "vitest"
import { defineImageCropperElements } from "../src/image-cropper"

const wait = (ms = 10) => new Promise((resolve) => setTimeout(resolve, ms))

beforeAll(() => {
  ;(
    Element.prototype as { getAnimations?: () => Animation[] }
  ).getAnimations ??= () => []
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
  defineImageCropperElements()
})

test("a cropper taken out of the page leaves its image's src in place", async () => {
  document.body.innerHTML = `
    <ui-image-cropper aria-label="Photo" src="photo.png">
      <ui-image-cropper-viewport>
        <ui-image-cropper-image><img alt="Photo" /></ui-image-cropper-image>
        <ui-image-cropper-selection></ui-image-cropper-selection>
      </ui-image-cropper-viewport>
    </ui-image-cropper>`
  const cropper = document.querySelector("ui-image-cropper")!
  const img = cropper.querySelector("img")!
  await wait()
  expect(img.getAttribute("src")).toBe("photo.png")
  expect(img.getAttribute("draggable")).toBe("false")
  cropper.remove()
  await wait()
  expect(img.getAttribute("src")).toBe("photo.png")
  expect(img.hasAttribute("draggable")).toBe(false)
  cropper.setAttribute("src", "other.png")
  document.body.append(cropper)
  await wait()
  expect(img.getAttribute("src")).toBe("other.png")
  cropper.remove()
  await wait()
  cropper.removeAttribute("src")
  document.body.append(cropper)
  await wait()
  expect(img.hasAttribute("src")).toBe(false)
})

test("an image taken out of a cropper still in the page loses the cropper's src", async () => {
  document.body.innerHTML = `
    <ui-image-cropper aria-label="Photo" src="photo.png">
      <ui-image-cropper-viewport>
        <ui-image-cropper-image><img alt="Photo" /></ui-image-cropper-image>
      </ui-image-cropper-viewport>
    </ui-image-cropper>`
  const part = document.querySelector("ui-image-cropper-image")!
  const img = part.querySelector("img")!
  await wait()
  expect(img.getAttribute("src")).toBe("photo.png")
  part.remove()
  document.body.append(img)
  await wait()
  expect(img.hasAttribute("src")).toBe(false)
})
