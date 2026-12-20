---
"@ui-sdk/core": patch
---

Image Cropper's `setCrop` throws before anything changes when the crop lacks a number for x, y, width or height, like an agent's partial crop. Before, every edge became NaN.
