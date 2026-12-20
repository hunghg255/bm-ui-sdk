# bm-ui-sdk changelog

Changes this fork makes on top of upstream UI SDK. Upstream's own changes are in
`packages/*/CHANGELOG.md`. Versions are `<upstream version>-bm.<n>`.

## 0.1.0-beta.24-bm.1 (unreleased)

Based on upstream `0.1.0-beta.24` (`8285d344`).

### Performance
- **Checkbox, Switch** (`@bm-ui-sdk/react`): the hidden native `<input>` renders
  only when the control takes part in a form (in a checkbox group, or with `name`,
  `required`, `form`) or has a custom `render`. Mount of 300 default controls,
  Chromium: Checkbox 21.4 → 10.4 ms, Switch 19.8 → 11.7 ms.
  New `hiddenInput` prop forces it on or off. **Behavior change:** a nameless
  control no longer fires native `input`/`change` events for a wrapping `<form>`
  and isn't reset by a form reset; pass `hiddenInput` if you need that.

### Fixes
- **Checkbox, Switch**: an author's `tabIndex` now reaches the control. Upstream
  always set `tabindex="0"`.

### Fork
- Packed as `@bm-ui-sdk/core` and `@bm-ui-sdk/react` by `scripts/bm/pack.mjs`;
  the sources still import `@ui-sdk/*`.
- Removed the upstream-only workflows (release, nightly, weekly, scheduled issue) and Dependabot.
