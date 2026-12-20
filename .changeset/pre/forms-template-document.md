---
"@ui-sdk/core": patch
---

A form control bound while it is still in a template, like one Solid renders under a pending `<Loading>`, now follows a reset of its form once it is in the page, and its cleanup removes the listener from the document it was added to.
