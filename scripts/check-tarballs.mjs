// Checks the tarballs a release uploads: `node scripts/check-tarballs.mjs <dir>`.
// `pnpm check:packages` packs copies of its own, so it never sees these, and a
// dependency left as `workspace:^` in one installs in no app.
import { execFileSync } from "node:child_process"
import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"

const root = path.resolve(import.meta.dirname, "..")
const dir = process.argv[2]

const versions = new Map()
for (const name of readdirSync(path.join(root, "packages"))) {
  const file = path.join(root, "packages", name, "package.json")
  const manifest = JSON.parse(readFileSync(file, "utf8"))
  if (!manifest.private) {
    versions.set(manifest.name, manifest.version)
  }
}

const tarballs = readdirSync(dir, { recursive: true })
  .filter((file) => file.endsWith(".tgz"))
  .map((file) => path.join(dir, file))
const errors = []
if (tarballs.length === 0) {
  errors.push(`No tarballs in ${dir}.`)
}

const workspaceOnly = /^(workspace|catalog|link|file|portal):/
const fields = ["dependencies", "peerDependencies", "optionalDependencies"]

for (const tarball of tarballs) {
  const manifest = JSON.parse(
    execFileSync("tar", ["-xzOf", tarball, "package/package.json"], {
      encoding: "utf8",
    })
  )
  const id = `${manifest.name}@${manifest.version}`
  const version = versions.get(manifest.name)
  if (version === undefined) {
    errors.push(`${id} isn't a package this workspace publishes.`)
    continue
  }
  if (manifest.version !== version) {
    errors.push(`${id} is packed at a version other than ${version}.`)
  }
  for (const field of fields) {
    for (const [name, range] of Object.entries(manifest[field] ?? {})) {
      if (workspaceOnly.test(range)) {
        errors.push(`${id} has ${field}["${name}"] set to "${range}".`)
      } else if (versions.has(name) && !range.includes(versions.get(name))) {
        errors.push(
          `${id} has ${field}["${name}"] set to "${range}", which doesn't name ${versions.get(name)}.`
        )
      }
    }
  }
  console.log(`${id} ${path.basename(tarball)}`)
}

if (errors.length > 0) {
  for (const error of errors) {
    console.error(`error: ${error}`)
  }
  process.exit(1)
}
console.log(`${tarballs.length} tarballs checked.`)
