# Upstream

bm-ui-sdk is a fork of [vercel-labs/ui](https://github.com/vercel-labs/ui)
(the `@ui-sdk/*` packages), published as `bm-ui-sdk-core` and
`bm-ui-sdk-react`.

## Current base

|                     |                                                                                                                                 |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Upstream commit     | [`8285d3442736d1a6d26a31c2f34d5672a5e254be`](https://github.com/vercel-labs/ui/commit/8285d3442736d1a6d26a31c2f34d5672a5e254be) |
| Upstream version    | `@ui-sdk/*` **0.1.0-beta.24** (npm, 2026-12-03)                                                                                 |
| Commit date         | 2026-12-03, "chore: version packages (beta) (#1650)"                                                                            |
| Tag in this repo    | `sdk-v0.1.0-beta.24`                                                                                                            |
| Branch in this repo | `upstream`: upstream as it was at the base, never edited by us                                                                  |
| Synced on           | 2026-12-20                                                                                                                      |

Upstream doesn't tag releases, so each base is the "version packages" commit
that bumped `packages/core/package.json` to the version on npm. To find it for
a version:

```bash
git log upstream/main --format='%h %ad %s' --date=short -S'"version": "0.1.0-beta.26"' -- packages/core/package.json
```

## Branches and tags

- `main`: the fork. Upstream at the base, plus our commits.
- `upstream`: upstream at the current base. Moves only when we sync.
- `sdk-v<version>`: one tag per upstream base we've synced to. Never moved.
- `bm-v<version>`: one tag per release we published to npm (see below).

What we changed since the base:

```bash
git log --oneline sdk-v0.1.0-beta.24..main --no-merges
git diff sdk-v0.1.0-beta.24 main --stat
```

## Syncing with upstream

```bash
git remote add upstream https://github.com/vercel-labs/ui   # once
git fetch upstream main
# What's new upstream since our base:
git log --oneline sdk-v0.1.0-beta.24..upstream/main
# Pick the target: a "version packages" commit, for example beta.26 (c6507be6).
git tag -a sdk-v0.1.0-beta.26 c6507be6 -m "Upstream @ui-sdk/* 0.1.0-beta.26"
git branch -f upstream sdk-v0.1.0-beta.26
git checkout -b sync/beta.26 main
git merge sdk-v0.1.0-beta.26        # resolve conflicts with our commits
```

Then:

1. Update the table above, the base in `NOTICE`, and `version` in
   `bm-release.json` (for example `0.1.0-beta.26-bm.1`).
2. Add a "Synced to upstream …" entry to `BM-CHANGELOG.md`, and read
   upstream's `packages/*/CHANGELOG.md` for behavior changes to call out.
3. Run the checks below, then merge `sync/beta.26` into `main` and push the
   new `sdk-v…` tag.

Our changes are separate, small commits so a merge conflicts as little as
possible. Sources keep importing `@ui-sdk/*`; only the packed tarballs are
renamed. Files we only add (`UPSTREAM.md`, `BM-CHANGELOG.md`, `NOTICE`,
`bm-release.json`, `scripts/bm/`) never conflict.

## Tooling that differs from upstream

|                                        | Upstream                                                       | bm-ui-sdk                                                                                                                               |
| -------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Packages                               | core, react, vue, svelte, solid, web, angular                  | **core and react only**                                                                                                                 |
| Build                                  | esbuild (`scripts/build/transpile.mjs`) + tsc 5.9 declarations | tsdown 0.23 on Rolldown 1.5 (`scripts/build/tsdown-build.mjs`), declarations from TypeScript 7.1                                        |
| TypeScript 7 (typecheck, declarations) | 7.0                                                            | 7.1.2 (`typescript7` in `pnpm-workspace.yaml`); react's `typescript` is 7.1 too (`catalog:ts7`)                                         |
| Lint                                   | ESLint                                                         | oxlint (`.oxlintrc.json`), loading eslint-plugin-react-hooks' compiler rules; `curly` replaces `scripts/check-braces.mjs`               |
| Format                                 | Prettier                                                       | oxfmt (`.oxfmtrc.json`)                                                                                                                 |
| Docs site                              | ui-sdk.dev, every framework                                    | `apps/docs` kept only to generate the Markdown docs core and react ship (`pnpm docs:packages`); its e2e suite (`tests/docs`) is removed |

Why the tsdown options are what they are (`tsdown-build.mjs`):

- `unbundle`: one output module per source module, as before, so singletons
  like the layer stack stay in one module and `#dev` and framework imports are
  left to the consumer's bundler.
- `dts.generator: "tsgo"`: declarations from TypeScript 7.1's emit API
  (rolldown-plugin-dts), run on `scripts/typescript7`.
- `banner`: "use client" on every React module except `--server` ones.
- `pure-annotations.mjs`: Rolldown doesn't add `/* @__PURE__ */` before
  `new Map()`, `new Set()`, `Symbol.for()` and the like, as esbuild did, so this
  plugin adds it with esbuild's rule.

When syncing:

- A conflict in a file that only differs by formatting: take upstream's
  version, then run `pnpm format:write`.
- Files upstream changed that we deleted (the other adapters, their examples,
  fixtures and docs pages, `tests/docs`, `tests/browser-build`): keep them
  deleted (`git rm` them while resolving the merge).
- A new spec or fixture for another framework only: delete it too. A shared
  spec stays; it skips what React has no fixture for.
- Mirror upstream build changes (`transpile.mjs`, `declarations.mjs`) into
  `tsdown-build.mjs`.
- New ESLint rules or suppressions upstream for React files go into
  `.oxlintrc.json` (per-file `"off"` overrides for suppressions).
- Framework lists in scripts are cut to React and marked `bm-ui-sdk:`
  (`check-code`, `check-coverage`, `public-exports`, `size`, `affected-specs`,
  `expert-scope`, `tests/playwright.config.ts`, `apps/docs/lib/frameworks.ts`).

## Checks

```bash
pnpm install
pnpm --filter @ui-sdk/core --filter @ui-sdk/react build
pnpm --filter @ui-sdk/core --filter @ui-sdk/react typecheck
pnpm lint:idioms && pnpm format
pnpm check:packages
(cd packages/core && npx vitest run)
(cd packages/react && npx vitest run)
cd tests && npx playwright test --project=react --project=react-ssr --project=react-data
```

## Publishing

Pushing a `bm-v<version>` tag publishes to npm (`.github/workflows/publish.yml`,
with the `NPM_TOKEN` secret):

```bash
# 1. Set "version" in bm-release.json, like 0.1.0-beta.24-bm.7, and note it in BM-CHANGELOG.md.
git commit -am "Release 0.1.0-beta.24-bm.7" && git push origin main
# 2. Tag that commit and push the tag.
git tag -a bm-v0.1.0-beta.24-bm.7 -m "Release 0.1.0-beta.24-bm.7"
git push origin bm-v0.1.0-beta.24-bm.7
```

The workflow checks the tag names bm-release.json's version, typechecks and
tests core and react, packs (`node scripts/bm/pack.mjs`), runs
`pnpm check:packages`, then publishes core and then react. A version with a
`-`, like `-bm.7`, goes to npm's `beta` tag, one without to `latest`. A
version already on npm is skipped, so a failed run can be re-run.

`NPM_TOKEN` must be an npm automation (or granular) token that can publish new
packages. The names are unscoped, `prefix` in `bm-release.json` plus the
package (`bm-ui-sdk-core`, `bm-ui-sdk-react`), so no npm organization is
needed. The repo is private, so the packages carry no npm provenance.

To build and publish from your own machine instead, run the same steps with
`scripts/bm/release.mjs`, after `npm login` (or with `NPM_TOKEN` set):

```bash
pnpm bm:release --dry-run   # everything but the upload
pnpm bm:release             # checks, builds, packs, publishes core then react
pnpm bm:release --tag       # and tags the commit bm-v<version> and pushes the tag
```

It refuses a working tree with changes and a version already on npm.
`--skip-checks` skips typecheck, unit tests and check:packages. A tag pushed
with `--tag` also starts the Publish workflow, which skips the versions
already on npm.

In bm-ui, set both packages to the new version (bm-ui imports
`bm-ui-sdk-core` and `bm-ui-sdk-react` by those names):

```json
"bm-ui-sdk-core": "0.1.0-beta.24-bm.6",
"bm-ui-sdk-react": "0.1.0-beta.24-bm.6"
```

pnpm 12 refuses packages published less than a day ago (`minimumReleaseAge`),
so add `bm-ui-sdk-*` to `minimumReleaseAgeExclude` in bm-ui's
`pnpm-workspace.yaml`.
