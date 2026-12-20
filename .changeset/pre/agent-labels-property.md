---
"@ui-sdk/core": patch
---

The agent's snapshot no longer throws when a component's element has a `labels` property that isn't the DOM's list of labels, like a web component with an option named `labels`. Naming reads `labels` only when it is that list.
