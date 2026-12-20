---
"@ui-sdk/core": patch
---

An agent's `setValue` on an Input, a Textarea or a PasswordInput takes only text, and no more than the field's `maxLength`, like a person typing. A number is still stored as text. Before, `onValueChange` got `null`, objects, lists and `true` as they were.
