// Formats generated text with oxfmt and the repo's .oxfmtrc.json, so a script's
// output matches what `pnpm format` would leave. oxfmt's API reads no config
// file itself.
import { readFileSync } from "node:fs"
import path from "node:path"
import { format } from "oxfmt"

const root = path.resolve(import.meta.dirname, "..")
const { $schema, ignorePatterns, ...options } = JSON.parse(
  readFileSync(path.join(root, ".oxfmtrc.json"), "utf8")
)

async function formatText(fileName, text) {
  const result = await format(fileName, text, options)
  if (result.errors?.length) {
    throw new Error(
      `oxfmt could not format ${fileName}: ${result.errors.map((error) => error.message).join("; ")}`
    )
  }
  return result.code
}

export { formatText }
