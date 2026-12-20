---
"@ui-sdk/core": patch
---

An agent step that changed nothing fails, so a save after it doesn't run. A `clear`, `open` or `close` the app cancels fails like a canceled `set`: `clear on Note (c1) didn't take: it is still "Draft".` An action that moves a component from where it is, like `increment` at the max or `next` on the last page, fails with `changed nothing` and what the component holds. A `clear` of an empty field or a `close` of a closed popup still passes.
