import svelte from "eslint-plugin-svelte"
import vue from "eslint-plugin-vue"
import tseslint from "typescript-eslint"

// Vue and Svelte only, which oxlint can't parse; .oxlintrc.json lints the rest.
// Rules written for apps stay off: Vue's multi-word names, and SvelteKit's
// `resolve()` for links.

const vueFiles = [
  "packages/vue/src/**/*.vue",
  "examples/*/vue/**/*.vue",
  "examples/components/*/vue/**/*.vue",
  "apps/playground/src/fixtures/**/*.vue",
]
const svelteFiles = [
  "packages/svelte/src/**/*.svelte",
  "examples/*/svelte/**/*.svelte",
  "examples/components/*/svelte/**/*.svelte",
  "apps/playground/src/fixtures/**/*.svelte",
]

const config = [
  { ignores: ["**/dist/**", "**/node_modules/**", "**/.svelte-kit/**"] },
  ...vue.configs["flat/recommended"].map((block) => ({
    ...block,
    files: vueFiles,
  })),
  { ...vue.configs["no-layout-rules"], files: vueFiles },
  {
    files: vueFiles,
    languageOptions: { parserOptions: { parser: tseslint.parser } },
    rules: { "vue/multi-word-component-names": "off" },
  },
  ...svelte.configs.recommended.map((block) => ({
    ...block,
    files: svelteFiles,
  })),
  {
    files: svelteFiles,
    languageOptions: { parserOptions: { parser: tseslint.parser } },
    rules: { "svelte/no-navigation-without-resolve": "off" },
  },
]

export default config
