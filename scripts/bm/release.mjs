// Builds and publishes bm-release.json's packages to npm from your own machine,
// the same steps as .github/workflows/publish.yml. UPSTREAM.md ("Publishing")
// lists the flags: --dry-run, --skip-checks, --tag.
import { spawnSync } from "node:child_process"
import {
  existsSync,
  readFileSync,
  writeFileSync,
  mkdtempSync,
  rmSync,
} from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { parseArgs } from "node:util"

const root = path.resolve(import.meta.dirname, "../..")
const { values: flags } = parseArgs({
  options: {
    "dry-run": { type: "boolean", default: false },
    "skip-checks": { type: "boolean", default: false },
    tag: { type: "boolean", default: false },
  },
})
const { scope, version, packages } = JSON.parse(
  readFileSync(path.join(root, "bm-release.json"), "utf8")
)
// A prerelease, like 0.1.0-beta.24-bm.1, goes to `beta`; a release to `latest`.
const distTag = version.includes("-") ? "beta" : "latest"
const gitTag = `bm-v${version}`

function step(title) {
  console.log(`\n▶ ${title}`)
}

// On Windows npm and pnpm are .cmd files, which Node runs only through a shell.
const viaShell = (cmd) =>
  process.platform === "win32" && cmd !== "git" && cmd !== "node"
const quote = (arg) =>
  /^[\w@./:=-]+$/.test(arg) ? arg : `"${arg.replaceAll('"', '\\"')}"`

function exec(fn, cmd, args, options) {
  return viaShell(cmd)
    ? fn([cmd, ...args].map(quote).join(" "), {
        cwd: root,
        shell: true,
        ...options,
      })
    : fn(cmd, args, { cwd: root, ...options })
}

function run(cmd, args, options = {}) {
  const result = exec(spawnSync, cmd, args, { stdio: "inherit", ...options })
  if (result.status !== 0) {
    console.error(`\n✖ ${cmd} ${args.join(" ")} failed.`)
    process.exit(result.status ?? 1)
  }
}

function output(cmd, args, options = {}) {
  const result = exec(spawnSync, cmd, args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    ...options,
  })
  if (result.error || result.status !== 0) {
    const error = new Error(
      (result.error?.message ?? result.stderr ?? "").trim() ||
        `${cmd} exited with ${result.status}`
    )
    throw error
  }
  return result.stdout.trim()
}

function fail(message) {
  console.error(`\n✖ ${message}`)
  process.exit(1)
}

const onNpm = (name, env) => {
  try {
    output("npm", ["view", `${name}@${version}`, "version"], { env })
    return true
  } catch {
    return false
  }
}

console.log(
  `Releasing ${packages.map((name) => `${scope}/${name}`).join(", ")} ${version} (npm tag: ${distTag})${flags["dry-run"] ? ", dry run" : ""}`
)

// A token in NPM_TOKEN goes in a throwaway npmrc, so your own ~/.npmrc is left alone.
let env = process.env
let npmrcDir
if (process.env.NPM_TOKEN) {
  npmrcDir = mkdtempSync(path.join(tmpdir(), "bm-release-"))
  const npmrc = path.join(npmrcDir, ".npmrc")
  writeFileSync(npmrc, "//registry.npmjs.org/:_authToken=${NPM_TOKEN}\n")
  env = { ...process.env, NPM_CONFIG_USERCONFIG: npmrc }
}

try {
  step("Checking the working tree and npm login")
  if (output("git", ["status", "--porcelain"]) !== "") {
    fail(
      "The working tree has changes. Commit or stash them, so what's published is a commit."
    )
  }
  if (!flags["dry-run"]) {
    let user
    try {
      user = output("npm", ["whoami"], { env })
    } catch (error) {
      fail(
        `Not logged in to npm. Run \`npm login\`, or set NPM_TOKEN.\n  npm whoami: ${error.message.split("\n")[0]}`
      )
    }
    console.log(`npm user: ${user}`)
  }
  const pending = packages.filter((name) => !onNpm(`${scope}/${name}`, env))
  if (pending.length === 0) {
    fail(
      `${version} is already on npm for every package. Bump "version" in bm-release.json.`
    )
  }

  if (!flags["skip-checks"]) {
    step("Typecheck")
    run("pnpm", [
      "--filter",
      "@ui-sdk/core",
      "--filter",
      "@ui-sdk/react",
      "typecheck",
    ])
    step("Unit tests")
    run("pnpm", [
      "--filter",
      "@ui-sdk/core",
      "--filter",
      "@ui-sdk/react",
      "test",
      // A slower machine than CI's: vitest's 5s default times out on some.
      "--testTimeout=30000",
    ])
  }

  step("Build and pack")
  run("node", ["scripts/bm/pack.mjs"])

  if (!flags["skip-checks"]) {
    step("Check the packed packages")
    run("pnpm", ["check:packages"])
  }

  // Core goes first: react depends on the same version of it.
  for (const name of packages) {
    const full = `${scope}/${name}`
    if (!pending.includes(name)) {
      console.log(`\n${full}@${version} is already on npm, skipping.`)
      continue
    }
    const tarball = path.join(
      ".bm-publish",
      `${scope.slice(1)}-${name}-${version}.tgz`
    )
    if (!existsSync(path.join(root, tarball))) {
      fail(`${tarball} is missing. Did the pack step fail?`)
    }
    step(`Publish ${full}@${version}`)
    run(
      "npm",
      [
        "publish",
        tarball,
        "--access",
        "public",
        "--tag",
        distTag,
        ...(flags["dry-run"] ? ["--dry-run"] : []),
      ],
      { env }
    )
  }

  if (flags.tag && !flags["dry-run"]) {
    step(`Tag ${gitTag}`)
    run("git", ["tag", "-a", gitTag, "-m", `Release ${version}`])
    run("git", ["push", "origin", gitTag])
  }

  console.log(
    `\n✔ ${flags["dry-run"] ? "Dry run done" : `Published ${version}`}.${
      flags.tag || flags["dry-run"]
        ? ""
        : ` Tag it with: git tag -a ${gitTag} -m "Release ${version}" && git push origin ${gitTag}`
    }`
  )
} finally {
  if (npmrcDir) {
    rmSync(npmrcDir, { recursive: true, force: true })
  }
}
