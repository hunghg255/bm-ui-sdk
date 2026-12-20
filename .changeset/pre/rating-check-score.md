---
"@ui-sdk/core": patch
---

Rating's `setValue` returns false and changes nothing for a score no star has, like 4.5 with whole stars, a negative score, or one past `max`. Before, it stored the score, no star was checked, and the form submitted none.
