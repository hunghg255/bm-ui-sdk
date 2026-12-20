// bm-ui-sdk: builds `src` into `dist` with tsdown: one module per source module,
// declarations from TypeScript 7.1, "use client" on React's client modules.
// UPSTREAM.md says why each option is set.
import { createRequire } from "node:module"
import { readdirSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { build } from "tsdown"
import { pureAnnotations } from "./pure-annotations.mjs"

const typescript7 = path.dirname(
  createRequire(
    path.join(import.meta.dirname, "../typescript7/package.json")
  ).resolve("typescript7/package.json")
)

// Everything but relative and absolute paths stays an import: packages,
// `#dev`-style subpath imports and framework modules.
const isExternal = (id) => !/^(\.{1,2}(\/|$)|\/|[A-Za-z]:[\\/]|\0)/.test(id)

function listSourceFiles(sourceDir) {
  return readdirSync(sourceDir, { recursive: true })
    .filter((file) => /\.tsx?$/.test(file) && !file.endsWith(".d.ts"))
    .map((file) => path.join(sourceDir, file))
}

async function tsdownBuild({
  packageDir,
  sourceDir,
  outDir,
  useClient = false,
  serverModules = [],
}) {
  const server = new Set(
    serverModules.map((file) => file.replace(/\.tsx?$/, ".js"))
  )
  await build({
    config: false,
    cwd: packageDir,
    entry: listSourceFiles(sourceDir),
    root: sourceDir,
    outDir,
    unbundle: true,
    format: "esm",
    platform: "neutral",
    target: "es2022",
    tsconfig: path.join(packageDir, "tsconfig.json"),
    // The sources as written, like esbuild's transform: no minifying, no
    // tree shaking, so a consumer's bundler sees every module whole.
    minify: false,
    treeshake: false,
    sourcemap: false,
    hash: false,
    clean: true,
    fixedExtension: false,
    outExtensions: () => ({ js: ".js", dts: ".d.ts" }),
    deps: { neverBundle: isExternal },
    plugins: [pureAnnotations()],
    dts: {
      generator: "tsgo",
      tsgo: {
        moduleUrl: pathToFileURL(path.join(typescript7, "lib/version.cjs"))
          .href,
      },
    },
    banner: useClient
      ? ({ fileName }) =>
          fileName.endsWith(".js") && !server.has(fileName)
            ? '"use client";'
            : undefined
      : undefined,
    publint: false,
    exports: false,
    report: false,
    logLevel: "warn",
    failOnWarn: false,
  })
}

export { tsdownBuild }
