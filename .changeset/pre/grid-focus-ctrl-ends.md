---
"@ui-sdk/core": patch
---

Control+Home and Control+End in `createGridFocus` go to the grid's first and last cell even when the first or last row isn't full, like a year grid whose last row holds one year.
