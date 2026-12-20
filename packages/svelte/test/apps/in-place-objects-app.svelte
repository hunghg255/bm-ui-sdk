<script lang="ts">
  import { createImageCropperController } from "@ui-sdk/core/image-cropper"
  import {
    ImageCropper,
    ImageCropperImage,
    ImageCropperSelection,
    ImageCropperViewport,
  } from "../../src/image-cropper"

  const controller = createImageCropperController()
  const crop = $state({ x: 0.1, y: 0.1, width: 0.5, height: 0.5 })

  export function nudge() {
    crop.x = 0.3
  }
  export function shown() {
    return controller.getCrop()?.x
  }
</script>

<ImageCropper aria-label="Photo" src="photo.png" {crop} {controller}>
  <ImageCropperViewport>
    <ImageCropperImage alt="" />
    <ImageCropperSelection />
  </ImageCropperViewport>
</ImageCropper>
