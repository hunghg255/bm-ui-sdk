---
"@ui-sdk/core": patch
---

An agent's `press` on a menu item now waits for the item's `onSelect` or `onAction` Promise, fails the step when it rejects, and reports it as still running after 15 seconds, like a press on a Button.
