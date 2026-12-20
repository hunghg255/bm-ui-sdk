---
"@ui-sdk/core": patch
---

An agent's `setValue` on a list of choices that holds one value, like a RadioGroup or a SegmentedControl, refuses a list and empty text. Before, the group stored either one and no option stayed checked.
