// On Windows npm and pnpm are .cmd files, which Node runs only through a
// shell, so these run them through one there, with each argument quoted.
import {
  execFileSync as nodeExecFileSync,
  spawnSync as nodeSpawnSync,
} from "node:child_process"

const shellCommands = new Set(["npm", "npx", "pnpm"])
const quote = (arg) =>
  /^[\w@./\\:=-]+$/.test(arg) ? arg : `"${arg.replaceAll('"', '\\"')}"`

function call(run, cmd, args, options) {
  return process.platform === "win32" && shellCommands.has(cmd)
    ? run([cmd, ...args].map(quote).join(" "), null, {
        ...options,
        shell: true,
      })
    : run(cmd, args, options)
}

const spawnSync = (cmd, args = [], options = {}) =>
  call(nodeSpawnSync, cmd, args, options)
const execFileSync = (cmd, args = [], options = {}) =>
  call(nodeExecFileSync, cmd, args, options)

export { execFileSync, spawnSync }
