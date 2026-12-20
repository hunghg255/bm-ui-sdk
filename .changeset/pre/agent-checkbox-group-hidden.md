---
"@ui-sdk/core": patch
---

A CheckboxGroup's `items` list only the checkboxes an agent could reach on their own. One hidden with `hidden`, `aria-hidden`, CSS or `inert` is left out, so its label stays off the snapshot and `setValue` can't check it.
