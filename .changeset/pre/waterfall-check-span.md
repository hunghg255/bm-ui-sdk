---
"@ui-sdk/core": patch
---

An agent's step on a Waterfall refuses a span it doesn't have, like `setValue("nope")`, a list or an object, or `expand("nope")`, and changes nothing. Before, `setValue` stored the value and the selected span lost its selection.
