// Writes the docs as Markdown into each package's docs folder, which the
// published tarballs ship, so the docs reach whoever installs a package.
// The release workflow runs it; run it alone to read what a release will ship.

//   node scripts/package-docs.mjs        Every package.
//   node scripts/package-docs.mjs react  Some.
import { build } from "esbuild"
import { mkdirSync, mkdtempSync, rmSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"

const docs = path.resolve(import.meta.dirname, "../apps/docs")
// Inside node_modules, so the bundle finds the packages it leaves outside.
const cache = path.resolve(import.meta.dirname, "../node_modules/.cache")
mkdirSync(cache, { recursive: true })
const out = mkdtempSync(path.join(cache, "package-docs-"))
try {
  // The docs app's modules are TypeScript with its `@/` paths, so they're
  // bundled to run here. TypeScript and the type table generator stay outside.
  await build({
    entryPoints: [path.join(docs, "lib/package-docs.ts")],
    outfile: path.join(out, "package-docs.mjs"),
    bundle: true,
    platform: "node",
    format: "esm",
    alias: { "@": docs },
    external: ["typescript", "fumadocs-typescript", "esbuild"],
    banner: {
      js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);",
    },
    logLevel: "warning",
  })
  const args = process.argv.slice(2)
  // Pages are read relative to the docs app, the way the site reads them.
  process.chdir(docs)
  const { writePackageDocs } = await import(
    pathToFileURL(path.join(out, "package-docs.mjs")).href
  )
  await writePackageDocs(args.length ? args : undefined)
} finally {
  rmSync(out, { recursive: true, force: true })
}
