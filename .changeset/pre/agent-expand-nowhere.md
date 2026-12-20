---
"@ui-sdk/core": patch
---

An agent's `expand` or `collapse` with nowhere to go fails the step: a Tree or Waterfall item with no children, a Resizable panel that can't collapse or isn't there, or a list in place of one item. One already expanded or collapsed still passes. A Tree's `expand` of an item with no children now returns `false` and leaves `expanded` as it is.
