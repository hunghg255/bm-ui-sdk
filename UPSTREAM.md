# Upstream

bm-ui-sdk is a fork of [vercel-labs/ui](https://github.com/vercel-labs/ui)
(the `@ui-sdk/*` packages), published as `@bm-ui-sdk/core` and
`@bm-ui-sdk/react`.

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

|                                        | Upstream                                                       | bm-ui-sdk                                                                                                                                      |
| -------------------------------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Build of core, react, vue, web         | esbuild (`scripts/build/transpile.mjs`) + tsc 5.9 declarations | tsdown 0.23 on Rolldown 1.5 (`scripts/build/tsdown-build.mjs`), declarations from TypeScript 7.1                                               |
| Build of solid, svelte, angular        | esbuild + babel, svelte-package, ng-packagr                    | unchanged                                                                                                                                      |
| TypeScript 7 (typecheck, declarations) | 7.0                                                            | 7.1.2 (`typescript7` in `pnpm-workspace.yaml`); react's `typescript` is 7.1 too (`catalog:ts7`)                                                |
| Lint                                   | ESLint for every framework                                     | oxlint (`.oxlintrc.json`) for React and Solid, loading the same ESLint plugins; ESLint only for `.vue` and `.svelte`, which oxlint can't parse |
| Format                                 | Prettier                                                       | oxfmt (`.oxfmtrc.json`, `htmlWhitespaceSensitivity: "strict"` so template text keeps its whitespace)                                           |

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
- Upstream's `scripts/build/transpile.mjs` and `declarations.mjs` changes still
  matter for solid and the Nuxt module; mirror build changes for the other
  packages into `tsdown-build.mjs`.
- New ESLint rules or suppressions upstream for React or Solid files go into
  `.oxlintrc.json` (per-file `"off"` overrides for suppressions).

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

## Publishing (by a person)

```bash
node scripts/bm/pack.mjs           # builds, renames, writes .bm-publish/*.tgz
npm publish .bm-publish/bm-ui-sdk-core-<version>.tgz --access public --tag beta
npm publish .bm-publish/bm-ui-sdk-react-<version>.tgz --access public --tag beta
git tag -a bm-v<version> -m "Published <version>" && git push origin bm-v<version>
```

Core goes first, because react depends on the exact same version. The scope
`@bm-ui-sdk` must exist on npm (a free organization) and your account must be able to publish to it;
to publish under another scope, change `scope` in `bm-release.json`.

In bm-ui, point the imports at the fork without editing them:

```json
"@ui-sdk/core": "npm:@bm-ui-sdk/core@0.1.0-beta.24-bm.1",
"@ui-sdk/react": "npm:@bm-ui-sdk/react@0.1.0-beta.24-bm.1"
```

pnpm 12 refuses packages published less than a day ago (`minimumReleaseAge`),
so add `@bm-ui-sdk/*` to `minimumReleaseAgeExclude` in bm-ui's
`pnpm-workspace.yaml`.
