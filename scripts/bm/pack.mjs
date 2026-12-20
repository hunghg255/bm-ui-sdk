// Packs the bm-ui-sdk packages for npm, renamed from @ui-sdk/<name> to
// bm-release.json's prefix plus <name> (bm-ui-sdk-core), without touching the sources (so upstream merges stay
// clean). Publishing is left to a person:
//
//   node scripts/bm/pack.mjs [--skip-build]
//   npm publish .bm-publish/<tarball> --access public --tag beta
//
// Steps per package: build, write its Markdown docs, `pnpm pack` (which applies
// publishConfig and replaces workspace:/catalog: ranges), unpack, rename the
// package and every `@ui-sdk/` specifier in it, then `npm pack` the result.
import {
  copyFileSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs"
import path from "node:path"
import { execFileSync } from "./spawn.mjs"

const root = path.resolve(import.meta.dirname, "../..")
const release = JSON.parse(
  readFileSync(path.join(root, "bm-release.json"), "utf8")
)
const { prefix, version, packages, repository } = release
const skipBuild = process.argv.includes("--skip-build")
const out = path.join(root, ".bm-publish")
const FROM = "@ui-sdk/"
const TO = prefix

const run = (cmd, args, cwd) =>
  execFileSync(cmd, args, { cwd, stdio: ["ignore", "pipe", "inherit"] })
    .toString()
    .trim()

if (!/^[a-z0-9][a-z0-9-]*-$/.test(prefix)) {
  throw new Error(`bm-release.json: bad prefix ${prefix}`)
}
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })

if (!skipBuild) {
  for (const name of packages) {
    console.log(`build ${name}`)
    run("pnpm", ["build"], path.join(root, "packages", name))
  }
  try {
    run("node", ["scripts/package-docs.mjs", ...packages], root)
  } catch {
    console.warn("package docs failed: packing without docs/")
  }
}

const rename = (spec) =>
  spec.startsWith(FROM) ? TO + spec.slice(FROM.length) : spec

const tarballs = []
for (const name of packages) {
  const pkgDir = path.join(root, "packages", name)
  const work = path.join(out, name)
  mkdirSync(work, { recursive: true })
  run("pnpm", ["pack", "--pack-destination", work], pkgDir)
  const file = path.join(
    work,
    readdirSync(work).find((f) => f.endsWith(".tgz"))
  )
  // Relative, since GNU tar (Git for Windows') reads D:\... as a remote host.
  run("tar", ["-xzf", path.basename(file)], work)
  rmSync(file)
  const dir = path.join(work, "package")

  const manifestPath = path.join(dir, "package.json")
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"))
  const upstreamName = manifest.name
  manifest.name = rename(manifest.name)
  manifest.version = version
  manifest.description = `${manifest.description} (bm-ui-sdk fork of ${upstreamName}.)`
  manifest.homepage = repository
  manifest.bugs = `${repository}/issues`
  manifest.repository = {
    type: "git",
    url: `git+${repository}.git`,
    directory: `packages/${name}`,
  }
  for (const field of [
    "dependencies",
    "peerDependencies",
    "optionalDependencies",
    "peerDependenciesMeta",
  ]) {
    const deps = manifest[field]
    if (!deps) {
      continue
    }
    manifest[field] = Object.fromEntries(
      Object.entries(deps).map(([dep, range]) =>
        dep.startsWith(FROM) && field !== "peerDependenciesMeta"
          ? [rename(dep), version]
          : [rename(dep), range]
      )
    )
  }
  delete manifest.devDependencies
  delete manifest.scripts
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)

  // Every import, type reference and doc that names an @ui-sdk package.
  let rewritten = 0
  const walk = (d) => {
    for (const entry of readdirSync(d)) {
      const p = path.join(d, entry)
      if (statSync(p).isDirectory()) {
        walk(p)
      } else if (
        /\.(m?js|cjs|d\.ts|d\.mts|ts|tsx|json|md|txt|css)$/.test(p) &&
        entry !== "package.json"
      ) {
        const text = readFileSync(p, "utf8")
        if (text.includes(FROM)) {
          writeFileSync(p, text.split(FROM).join(TO))
          rewritten++
        }
      }
    }
  }
  walk(dir)
  copyFileSync(path.join(root, "NOTICE"), path.join(dir, "NOTICE"))
  copyFileSync(path.join(root, "LICENSE"), path.join(dir, "LICENSE"))

  const packed = run("npm", ["pack", "--json", "--pack-destination", out], dir)
  const tarball = JSON.parse(packed)[0].filename
  tarballs.push(tarball)
  console.log(
    `${upstreamName} -> ${manifest.name}@${version}: ${rewritten} files renamed, ${tarball}`
  )
}

console.log("\nCheck, then publish (in this order, core first):")
for (const t of tarballs) {
  console.log(`  npm publish .bm-publish/${t} --access public --tag beta`)
}
