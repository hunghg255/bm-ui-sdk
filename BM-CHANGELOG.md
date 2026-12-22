# bm-ui-sdk changelog

Changes this fork makes on top of upstream UI SDK. Upstream's own changes are in
`packages/*/CHANGELOG.md`. Versions are `<upstream version>-bm.<n>`.

## 0.1.0-beta.24-bm.6

### Fixes

- **A closed popup no longer keeps the page it opened from in memory** (Popover,
  Dialog, Drawer, Menu, Select, Tooltip and Hover Card). One that outlives its
  page, like a dialog a layout keeps mounted, held its trigger, what had focus
  and all their ancestors until its next open. They're held weakly now. Focus
  returns as before, including to the next row when the trigger's row leaves.
- **A toast region no longer keeps the page focus came from in memory.**

## 0.1.0-beta.24-bm.5

No code changes since bm.4.

### Fixes

- **Both packages ship their `docs/` again.** bm.4 was packed on Windows, where
  the docs generator failed and the pack went on without them.
- Text files, like the CSS, README and LICENSE, have LF line endings again.

## 0.1.0-beta.24-bm.4

### Fixes

Found by running the React tests under StrictMode, following
[react-tla](https://github.com/kitten/react-tla)'s rule that an effect must
survive setup → cleanup → setup:

- **A group or control named by its label or legend** (a radio or checkbox
  group in a field set, a form-associated control, a native input's control)
  kept the legend's or label's `aria-labelledby` for good once its part
  rebound, so a later `aria-label` or label change was ignored. This happened
  under StrictMode and, in production, whenever `<Activity>` showed it again.
  The value it wrote now belongs to the element across binds, and a cleaned-up
  bind's pending update no longer runs.

## 0.1.0-beta.24-bm.3

### Performance

Measured in bm-ui on a Select with 20,000 options (production build, Chromium):

- **Select, Combobox, Autocomplete, Listbox** with data `items`: the first open
  of a big list is about 4× faster. Each item's entry is a class instance, not
  an object literal with its own `disabled` getter, and the key → entry map is
  built only once lookups get frequent (a few lookups scan the list). The first
  open of the 20,000 options went from about 310 ms to about 75 ms of script.
- **`count()` and the empty state**: the match count is cached per list, so
  parts that read it on every render no longer walk all items each time.
  Typing in the 20,000-option Select no longer makes long tasks.

## 0.1.0-beta.24-bm.2

### Fixes

Found by model checking with [tla-ts](https://github.com/aidenybai/tla-ts),
each kept as a regression test:

- **Dialog, Drawer**: a nested dialog unmounted while open now leaves its
  parent's stack, so the parent loses `data-nested-open` and
  `--dialog-stack`.
- **Listbox, selection**: Shift+Space or Shift+click after the anchor item
  left the list selects from the item pressed. It used to select nothing.
- **`createGridFocus`**: when the active cell's row or column is removed, the
  first allowed cell takes the tab stop. The grid used to have none.
- **`createRovingFocus`**: setting the stop back to `null` after the item that
  claimed it left now finds a stop again.

## 0.1.0-beta.24-bm.1

Based on upstream `0.1.0-beta.24` (`8285d344`).

### Performance

- **Checkbox, Switch** (`bm-ui-sdk-react`): the hidden native `<input>` renders
  only when the control takes part in a form (in a checkbox group, or with `name`,
  `required`, `form`) or has a custom `render`. Mount of 300 default controls,
  Chromium: Checkbox 21.4 → 10.4 ms, Switch 19.8 → 11.7 ms.
  New `hiddenInput` prop forces it on or off. **Behavior change:** a nameless
  control no longer fires native `input`/`change` events for a wrapping `<form>`
  and isn't reset by a form reset; pass `hiddenInput` if you need that.

- **Built with tsdown (Rolldown).** App bundles come out the same size as
  with upstream's npm build: in bm-ui, 46 components each built alone, gzip,
  every one within 0.1 KB (total 1993.5 KB either way). An earlier note here
  claimed smaller bundles; that compared against a different upstream build.

### Fixes

- **Checkbox, Switch**: an author's `tabIndex` now reaches the control. Upstream
  always set `tabindex="0"`.

### Fork

- **Core and React only.** The Vue, Svelte, Solid, Web Components and Angular
  adapters are removed, with their examples, playground fixtures, docs pages,
  specs and tooling (Angular compiler, Nuxt, vue-tsc, svelte-check, ESLint).
  `pnpm install` drops 106 packages. The React and core packages are unchanged:
  same files, same exports, same docs apart from behaviors that only web
  components had.

- Packed as `bm-ui-sdk-core` and `bm-ui-sdk-react` by `scripts/bm/pack.mjs`;
  the sources still import `@ui-sdk/*`.
- Build: tsdown 0.23 + Rolldown 1.5 for core, react, vue and web, with
  declarations from TypeScript 7.1.2 (was esbuild + tsc 5.9). Build time:
  core 12.6 → 3.7 s, react 13.8 → 2.9 s, vue 16.5 → 4.9 s, web 11.6 → 2.6 s.
  Same files, same exports, same "use client" placement.
- Tooling: Vite 8.4.4, Rolldown 1.5.1, TypeScript 7.1.2; oxlint replaces ESLint
  and oxfmt replaces Prettier.
- CI is paused (run it by hand from the Actions tab). Pushing a `bm-v<version>`
  tag publishes to npm (`.github/workflows/publish.yml`).
- Removed the upstream-only workflows (release, nightly, weekly, scheduled issue) and Dependabot.
