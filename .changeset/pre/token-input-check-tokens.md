---
"@ui-sdk/core": patch
---

Token Input's `setValue` and `insert` throw before anything changes when they get something other than text and tokens with a type, a value and a label, like an agent's token with no label. Before, a controlled input took the value and its next render threw.
