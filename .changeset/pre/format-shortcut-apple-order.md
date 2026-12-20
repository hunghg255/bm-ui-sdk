---
"@ui-sdk/core": patch
---

`formatShortcut` on Apple platforms writes modifiers in the order Control, Option, Shift, Command, whatever order the shortcut lists them, so `mod+shift+o` shows ⇧⌘O.
