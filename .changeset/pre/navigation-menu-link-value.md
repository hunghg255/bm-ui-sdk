---
"@ui-sdk/core": patch
---

Navigation Menu's `setValue` returns false and opens nothing for an item that holds only a link, or a value no item has. Before, the menu read as open with no panel showing. An agent's snapshot lists only the items that open a panel, so a press on a link's text no longer opens its item and reports success.
