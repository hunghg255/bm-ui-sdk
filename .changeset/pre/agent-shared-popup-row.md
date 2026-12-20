---
"@ui-sdk/core": patch
---

A popup that several rows open, like one delete dialog with a trigger in each row, is on the row it opened from while it's open, and on no row while it's closed, so a step that names a row never reaches the dialog another row opened.
