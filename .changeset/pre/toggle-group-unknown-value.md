---
"@ui-sdk/core": patch
---

A ToggleGroup's `toggle` presses no value that none of its toggles has, and its `setValue` keeps each value once. Before, `toggle("nope")` stored `["nope"]` and left nothing pressed, even with `deselectable={false}`.
