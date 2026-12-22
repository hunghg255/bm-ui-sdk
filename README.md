# bm-ui-sdk

A fork of [UI SDK](https://github.com/vercel-labs/ui) (Apache-2.0) for
[bm-ui](https://github.com/BM-Hospital/bm-ui): keyboard navigation, focus,
selection, dismissal, popups, drag and drop and the ARIA they need, in
`bm-ui-sdk-core`, with the React adapter `bm-ui-sdk-react`.

Not affiliated with Vercel. Upstream's docs are at [ui-sdk.dev](https://ui-sdk.dev/docs).

## How it differs from upstream

|                  |                                                                                                                                                             |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base             | upstream `0.1.0-beta.24`, commit [`8285d344`](https://github.com/vercel-labs/ui/commit/8285d3442736d1a6d26a31c2f34d5672a5e254be)                            |
| Packages         | `core` and `react` only; the Vue, Svelte, Solid, Web Components and Angular adapters are removed                                                            |
| Build            | tsdown on Rolldown, declarations from TypeScript 7.1 (upstream: esbuild + tsc 5.9). 3–5× faster builds; app bundles the same size                           |
| Lint and format  | oxlint and oxfmt (upstream: ESLint and Prettier)                                                                                                            |
| Behavior changes | Checkbox and Switch render their hidden input only when they take part in a form, and take an author's `tabIndex`. See [BM-CHANGELOG.md](./BM-CHANGELOG.md) |

[UPSTREAM.md](./UPSTREAM.md) says how to sync with upstream and how to publish.

## Install

```bash
npm install bm-ui-sdk-react bm-ui-sdk-core
```

Import from `bm-ui-sdk-core` and `bm-ui-sdk-react`, as bm-ui does, and pin
both to the same version:

```json
{
  "dependencies": {
    "bm-ui-sdk-core": "0.1.0-beta.24-bm.4",
    "bm-ui-sdk-react": "0.1.0-beta.24-bm.4"
  }
}
```

Don't install them under upstream's names (`"@ui-sdk/core": "npm:bm-ui-sdk-core@…"`):
`bm-ui-sdk-react` depends on `bm-ui-sdk-core` by its own name, so npm would
install core twice, under both names.

Each package ships its docs as Markdown in `docs/`, and core ships the agent
skill in `skills/ui-sdk/`.

## Example

Every component in UI SDK is built from behaviors. You start by creating the primitive with behaviors.

Don't worry, you don't need to learn how to write this. Your agents will. And we made them really good at it.

```ts
import { createFocusRecovery, definePrimitive } from "bm-ui-sdk-core"

const searchField = definePrimitive({
  name: "search-field",
  state: () => ({ value: "" }),
  api: (context) => ({
    set: (value: string) => context.store.set({ value }),
    recovery: createFocusRecovery({ fallback: () => context.element("input") }),
  }),
  slots: (slot) => ({
    input: slot({
      attrs: (state) => ({ value: state.value }),
      on: {
        input: (event, { api }) =>
          api.set((event.target as HTMLInputElement).value),
      },
    }),
    clear: slot({
      present: (state) => state.value !== "",
      attrs: () => ({ type: "button" }),
      press: ({ api }) => api.set(""),
      bind: (el, part) => part.api.recovery.bind(el, part),
    }),
  }),
})

export { searchField }
```

Then render it in React with `createParts`:

```tsx
import { createParts } from "bm-ui-sdk-react/primitive"
import { searchField } from "./search-field"

const parts = createParts(searchField, { input: "input", clear: "button" })

const SearchField = parts.Root
const SearchFieldInput = parts.Input
const SearchFieldClear = parts.Clear

function Search() {
  return (
    <SearchField>
      <SearchFieldInput placeholder="Search" />
      <SearchFieldClear>Clear</SearchFieldClear>
    </SearchField>
  )
}

export { Search }
```

## Develop

Node 22+ and pnpm 10 (`corepack pnpm@10.34.5`).

```bash
pnpm install
pnpm build              # packages/core and packages/react, with tsdown
pnpm typecheck
pnpm lint && pnpm lint:idioms && pnpm format
(cd packages/core && npx vitest run)
(cd packages/react && npx vitest run)
pnpm playground         # every fixture, on http://localhost:5300
pnpm test               # Playwright, React projects
node scripts/bm/pack.mjs   # the tarballs to publish, in .bm-publish/
```

[CONTRIBUTING.md](CONTRIBUTING.md) and `contributing/` are upstream's guides,
and still describe how code is written here.

## Issues and security

Report bugs in this fork on [its issues](https://github.com/hunghg255/bm-ui-sdk/issues).
A vulnerability that is also in upstream UI SDK goes to Vercel, as
[SECURITY.md](SECURITY.md) says.

## License

Apache-2.0, as upstream. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
