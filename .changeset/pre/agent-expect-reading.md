---
"@ui-sdk/core": patch
---

An agent's `expect` checks a reading nothing sets, like a Progress or Meter value, against the value the snapshot shows. Before, it read `null`.
