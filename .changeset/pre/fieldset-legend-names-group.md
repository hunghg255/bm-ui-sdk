---
"@ui-sdk/core": patch
---

A radio group or checkbox group inside a `FieldSet` takes its name from the legend when nothing else names it, as the Field docs say. A group's own `aria-label` or `aria-labelledby` still wins.
