---
"@ui-sdk/core": patch
---

Nested popups that mount open in the same commit no longer show again for every popup around them. Ten levels showed 1,023 times and froze the page for seconds; they now show 55 times, still stacked outer to inner.
