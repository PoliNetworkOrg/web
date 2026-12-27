import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { runInNewContext } from "node:vm"
import test from "node:test"

import { transformWithOxc } from "vite"

/** Compiles a component for `mount`: TypeScript and JSX away, then its imports and exports as CommonJS. */
async function compile(file) {
  const source = readFileSync(new URL(file, import.meta.url), "utf8")
  const { code } = await transformWithOxc(source, file, { lang: "tsx", jsx: { runtime: "classic" }, target: "es2022" })
  const names = (list) => list.replace(/\s+as\s+/g, ": ")
  return code
    .replace(/^import\s+(\w+)\s*,\s*\{([^}]*)\}\s*from\s*"([^"]+)";?/gm, (_, name, list, id) =>
      `const ${name} = require("${id}").default; const {${names(list)}} = require("${id}");`)
    .replace(/^import\s+\*\s+as\s+(\w+)\s+from\s*"([^"]+)";?/gm, (_, name, id) => `const ${name} = require("${id}");`)
    .replace(/^import\s+\{([^}]*)\}\s*from\s*"([^"]+)";?/gm, (_, list, id) => `const {${names(list)}} = require("${id}");`)
    .replace(/^import\s+(\w+)\s+from\s*"([^"]+)";?/gm, (_, name, id) => `const ${name} = require("${id}").default;`)
    .replace(/^export\s+(?:async\s+)?function\s+(\w+)/gm, (match, name) => `exports.${name} = ${name};\n${match.replace(/^export\s+/, "")}`)
    .replace(/^export\s+const\s+(\w+)\s*=/gm, "const $1 = exports.$1 =")
    .replace(/^export\s+\{([^}]*)\};?/gm, (_, list) => `Object.assign(exports, {${list}});`)
}

// Run the real component handlers/effects with deterministic hooks and browser APIs.
async function mount(file, name, props = {}) {
  const slots = [], effects = []
  let cursor = 0, dirty = false, tree, rejectClipboard = false
  const same = (a, b) => a && a.length === b.length && a.every((value, i) => Object.is(value, b[i]))
  const react = {
    createElement: (type, props, ...children) => ({ type, props: { ...props, children } }),
    Fragment: "fragment", createContext: () => ({ Provider: "provider" }),
    useState(initial) {
      const id = cursor++
      slots[id] ??= { value: initial }
      return [slots[id].value, (value) => {
        const next = typeof value === "function" ? value(slots[id].value) : value
        if (!Object.is(next, slots[id].value)) { slots[id].value = next; dirty = true }
      }]
    },
    useRef(initial) {
      const id = cursor++
      slots[id] ??= { current: initial }
      return slots[id]
    },
    useCallback(fn, deps) {
      const id = cursor++
      if (!same(slots[id]?.deps, deps)) slots[id] = { value: fn, deps }
      return slots[id].value
    },
    useEffect(fn, deps) {
      const id = cursor++
      if (!same(slots[id]?.deps, deps)) effects.push(() => {
        slots[id]?.cleanup?.()
        slots[id] = { deps, cleanup: fn() }
      })
    },
  }
  const code = await compile(file)
  const exports = {}
  runInNewContext(code, {
    exports, React: react,
    require(id) {
      if (id === "react") return react
      if (id === "react-icons/fi") return { FiCheck: "check", FiCopy: "copy" }
      if (id === "@/components/card-icon") return { CardIcon: "card" }
      if (id === "@/components/card-deck") return { CardDeck: "deck" }
      if (id === "@/components/layout/page") return { CONTAINER: "", SECTION_TITLE: "" }
      if (id === "../card-group") return { CardGroup: "group" }
      if (id === "./cards") return { FEATURED_CARD: {}, freshmanCardProps: (card) => ({ title: card.title }) }
      if (id === "./constants") return { techTools: {} }
      if (id === "use-intl") {
        // Messages are out of scope here: a key reads as itself
        const t = Object.assign((key) => key, { rich: (key) => key, has: () => true })
        return { useTranslations: () => t, useLocale: () => "it", useFormatter: () => ({}) }
      }
      if (id === "@/lib/utils") return { cn: (...classes) => classes.filter(Boolean).join(" ") }
      throw new Error(`Unexpected import: ${id}`)
    },
    navigator: { clipboard: { async writeText() { if (rejectClipboard) throw new Error("denied") } } },
    setTimeout: () => 0, clearTimeout() {},
  })
  function render() {
    let attempts = 0
    do {
      assert.ok(attempts++ < 20, "component render did not settle")
      dirty = false; cursor = 0; tree = exports[name](props)
      while (effects.length) effects.shift()()
    } while (dirty)
  }
  function find(node, type) {
    if (!node || typeof node !== "object") return null
    if (node.type === type) return node
    for (const child of node.props?.children?.flat(Infinity) ?? []) {
      const match = find(child, type); if (match) return match
    }
    return null
  }
  render()
  return {
    node: (type) => find(tree, type), text: () => JSON.stringify(tree),
    async copy(reject) { rejectClipboard = reject; await find(tree, "button").props.onClick(); render() },
    unmount() { for (const slot of slots) slot?.cleanup?.() },
  }
}

test("clipboard rejection announces recovery and never claims success", async () => {
  const view = await mount("../src/components/chi-siamo/copy-tax-code.tsx", "CopyTaxCode", { value: "97927490157" })
  await view.copy(true)
  assert.ok(view.node("output"), "clipboard recovery must have an accessible status output")
  // Messages read as their keys here: "failed" asks to copy by hand, "copied" confirms
  assert.match(view.text(), /"failed"/)
  assert.doesNotMatch(view.text(), /"copied"/)
  await view.copy(false)
  assert.match(view.text(), /"copied"/)
  assert.doesNotMatch(view.text(), /"failed"/)
  view.unmount()
})


test("the mobile guides deck keeps the first featured resource after merging main", async () => {
  const guides = [1, 2, 3, 4].map((id) => ({ id, group: "guides", title: `Guide ${id}` }))
  const view = await mount("../src/components/matricole/guides.tsx", "MatricoleGuides", {
    content: { resources: guides, telegram: [] },
  })
  assert.deepEqual(view.node("deck").props.items.map((guide) => guide.id), [1, 2, 3, 4])
  view.unmount()
})
