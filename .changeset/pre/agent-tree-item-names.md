---
"@ui-sdk/core": patch
---

An agent's `setExpanded` or `setChecked` on a Tree or Waterfall takes an item's label, and refuses a name its items don't have when they come from `items`.
