# bm-ui-sdk changelog

Changes this fork makes on top of upstream UI SDK. Upstream's own changes are in
`packages/*/CHANGELOG.md`. Versions are `<upstream version>-bm.<n>`.

## 0.1.0-beta.24-bm.1 (unreleased)

Based on upstream `0.1.0-beta.24` (`8285d344`).

### Fork
- Packed as `@bm-ui-sdk/core` and `@bm-ui-sdk/react` by `scripts/bm/pack.mjs`;
  the sources still import `@ui-sdk/*`.
- Removed the upstream-only workflows (release, nightly, weekly, scheduled issue).
