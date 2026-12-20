// bm-ui-sdk: a Rolldown plugin that marks the expressions esbuild marks as
// free of side effects, so an app's bundler can still drop an unused module
// built by tsdown. esbuild writes `/* @__PURE__ */` before `new Map()`,
// `new Set([…])`, `new Date()`, `Symbol.for("…")` and the like when their
// arguments can't run code; Rolldown keeps the annotations the sources write,
// but adds none of these. This follows esbuild's rule, erring toward fewer.
import { parseAst } from "rolldown/parseAst"

const collections = new Set(["Map", "Set", "WeakMap", "WeakSet"])
const annotated = /[@#]__PURE__\s*\*\/\s*$/

// Values whose evaluation can't run user code: literals and plain names.
const isSimple = (node) =>
  !!node &&
  (node.type === "Literal" ||
    node.type === "Identifier" ||
    (node.type === "TemplateLiteral" && node.expressions.length === 0) ||
    (node.type === "UnaryExpression" &&
      node.operator === "-" &&
      node.argument.type === "Literal"))

const isNullish = (node) =>
  (node.type === "Literal" && node.value === null) ||
  (node.type === "Identifier" && node.name === "undefined")

// Like esbuild: a collection built from nothing, or from an array literal of
// simple values (pairs of them for a Map), never from an iterable it would
// have to walk, which could run code.
function isPureCollection(name, args) {
  if (args.length === 0) {
    return true
  }
  if (args.length !== 1) {
    return false
  }
  const [arg] = args
  if (isNullish(arg)) {
    return true
  }
  if (arg.type !== "ArrayExpression") {
    return false
  }
  return arg.elements.every((element) =>
    name === "Map" || name === "WeakMap"
      ? element?.type === "ArrayExpression" &&
        element.elements.length === 2 &&
        element.elements.every(isSimple)
      : isSimple(element)
  )
}

function isPure(node) {
  if (node.type === "NewExpression" && node.callee.type === "Identifier") {
    const { name } = node.callee
    if (collections.has(name)) {
      return isPureCollection(name, node.arguments)
    }
    if (name === "Date") {
      return (
        node.arguments.length === 0 ||
        (node.arguments.length === 1 && node.arguments[0].type === "Literal")
      )
    }
    return false
  }
  if (node.type === "CallExpression") {
    const { callee, arguments: args } = node
    const literalArgs =
      args.length === 0 || (args.length === 1 && args[0].type === "Literal")
    return (
      literalArgs &&
      ((callee.type === "Identifier" && callee.name === "Symbol") ||
        (callee.type === "MemberExpression" &&
          !callee.computed &&
          callee.object.type === "Identifier" &&
          callee.object.name === "Symbol" &&
          callee.property.name === "for"))
    )
  }
  return false
}

function pureOffsets(code) {
  const offsets = []
  const visit = (node) => {
    if (Array.isArray(node)) {
      node.forEach(visit)
      return
    }
    if (!node || typeof node !== "object") {
      return
    }
    if (typeof node.type === "string" && isPure(node)) {
      const before = code.slice(Math.max(0, node.start - 24), node.start)
      if (!annotated.test(before)) {
        offsets.push(node.start)
      }
    }
    for (const key in node) {
      if (key !== "type" && key !== "start" && key !== "end") {
        visit(node[key])
      }
    }
  }
  visit(parseAst(code))
  return offsets
}

function addPureAnnotations(code) {
  const offsets = pureOffsets(code).sort((a, b) => b - a)
  let result = code
  for (const offset of offsets) {
    result = `${result.slice(0, offset)}/* @__PURE__ */ ${result.slice(offset)}`
  }
  return result
}

function pureAnnotations() {
  return {
    name: "bm:pure-annotations",
    renderChunk(code, chunk) {
      if (!chunk.fileName.endsWith(".js") || chunk.fileName.endsWith(".d.js")) {
        return null
      }
      const result = addPureAnnotations(code)
      return result === code ? null : { code: result, map: null }
    },
  }
}

export { addPureAnnotations, pureAnnotations }
