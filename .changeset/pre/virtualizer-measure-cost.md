---
"@ui-sdk/core": patch
---

Measuring a row in `createVirtualizer` moves only the rows after it, so it no longer reads every row's key and estimate again. A measurement in a long list costs far less.
