---
"@ui-sdk/core": patch
---

An agent's set of a list other than a value, like a tree's `setChecked` or a command's `setPages`, takes one value as a list of one and refuses anything else that isn't a list, as `setValue` does. Before, the method got `true` or a number as is, and a controlled component's next render threw.
