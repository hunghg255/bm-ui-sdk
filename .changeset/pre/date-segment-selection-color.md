---
"@ui-sdk/core": patch
---

`web.css` keeps the text of a focused Date Input or Time Input segment readable on a page that sets its own `::selection` color. Before, the selected text took the page's color, which could match the segment's fill.
