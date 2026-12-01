import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { runInNewContext } from "node:vm"
import test from "node:test"
import { transformWithOxc } from "vite"

// Run the actual hooks and components with deterministic browser events, as in carousel-feedback.test.mjs.
async function load(file, imports, globals = {}) {
  const source = readFileSync(new URL(file, import.meta.url), "utf8")
  const { code } = await transformWithOxc(source, file, { lang: "tsx", jsx: { runtime: "classic" } })
  const names = (list) => list.replace(/\s+as\s+/g, ": ")
  const commonjs = code
    .replace(/^import\s+\{([^}]*)\}\s*from\s*"([^"]+)";?/gm,
      (_, list, id) => `const {${names(list)}} = require("${id}");`)
    .replace(/^import\s+(\w+)\s+from\s*"([^"]+)";?/gm,
      (_, name, id) => `const ${name} = require("${id}").default;`)
    .replace(/^export\s+function\s+(\w+)/gm,
      (match, name) => `exports.${name} = ${name};\n${match.replace(/^export\s+/, "")}`)
    .replace(/^export\s+const\s+(\w+)\s*=/gm, "const $1 = exports.$1 =")
    .replace(/^export\s+\{([^}]*)\};?/gm, (_, list) => `Object.assign(exports, {${list}});`)
  const exports = {}
  runInNewContext(commonjs, {
    exports, React: imports.react, ...globals,
    require(id) {
      assert.ok(id in imports, `Unexpected import: ${id}`)
      return imports[id]
    },
  })
  return exports
}

function hooks() {
  const slots = [], pending = []
  let cursor = 0
  const same = (a, b) => a && a.length === b.length && a.every((value, i) => Object.is(value, b[i]))
  const effect = (fn, deps) => {
    const id = cursor++
    if (!same(slots[id]?.deps, deps)) pending.push(() => {
      slots[id]?.cleanup?.()
      slots[id] = { deps, cleanup: fn() }
    })
  }
  return {
    react: {
      createElement: (type, props, ...children) => ({ type, props: { ...props, children } }),
      Fragment: "fragment",
      useState(initial) {
        const id = cursor++
        slots[id] ??= { value: typeof initial === "function" ? initial() : initial }
        return [slots[id].value, (value) => {
          slots[id].value = typeof value === "function" ? value(slots[id].value) : value
        }]
      },
      useRef(initial) {
        const id = cursor++
        slots[id] ??= { current: initial }
        return slots[id]
      },
      useMemo: (fn) => fn(),
      useEffect: effect,
      useLayoutEffect: effect,
    },
    render(fn) {
      cursor = 0
      const result = fn()
      while (pending.length) pending.shift()()
      return result
    },
    unmount() { for (const slot of slots) slot?.cleanup?.() },
  }
}

async function visibility(options) {
  const view = hooks()
  let observer
  const { useInView } = await load("../src/utils/motion.ts", { react: view.react }, {
    IntersectionObserver: class {
      constructor(callback) { this.callback = callback; this.connected = true; observer = this }
      observe() {}
      disconnect() { this.connected = false }
    },
  })
  const ref = { current: {} }
  const render = () => view.render(() => useInView(ref, options))
  render()
  return {
    emit(ratio, intersecting = ratio > 0) {
      if (observer.connected) observer.callback([{ isIntersecting: intersecting, intersectionRatio: ratio }])
      return render()
    },
    unmount: view.unmount,
  }
}

test("visibility waits for the requested ratio and resets below it", async () => {
  const view = await visibility({ amount: 0.6 })
  assert.equal(view.emit(0.1), false)
  assert.equal(view.emit(0.6), true)
  assert.equal(view.emit(0.4), false)
  assert.equal(view.emit(0), false)
  view.unmount()
})

test("once only latches after the requested visibility is reached", async () => {
  const view = await visibility({ amount: 0.6, once: true })
  assert.equal(view.emit(0.1), false)
  assert.equal(view.emit(0.6), true)
  assert.equal(view.emit(0), true)
  view.unmount()
})

test("the default visibility threshold still accepts an intersecting edge", async () => {
  const view = await visibility({})
  assert.equal(view.emit(0, true), true)
  assert.equal(view.emit(0, false), false)
  view.unmount()
})

async function background() {
  const view = hooks()
  let resolve, reject, downloads = 0
  const decoded = new Promise((ok, fail) => { resolve = ok; reject = fail })
  const imports = {
    react: view.react,
    "@/lib/utils": { cn: (...classes) => classes.filter(Boolean).join(" ") },
    "@/assets/shapes/looper.svg?img": { default: { src: "/looper.svg" } },
    "@/assets/shapes/looper-line.webp?img": { default: { src: "/looper-line.webp" } },
  }
  const looper = await load("../src/components/background/looper.tsx", imports, {
    Image: class { decode() { downloads++; return decoded } },
  })
  const scene = await load("../src/components/background/index.tsx", {
    ...imports,
    "@/components/shapes": { Shape: "shape" },
    "@/utils/footer-routes": { hasFooter: () => true },
    "@/utils/use-route-pathname": { useRoutePathname: () => "/storia" },
    "./animate": { animateScene: () => () => {} },
    "./looper": looper,
    "./measure": { MEASURE_SCRIPT: "", measureScene: () => 1 },
    "./scene": { figmaScene: () => [{ id: "looper", variant: "looper", layout: "desktop" }] },
  }, {
    matchMedia: () => ({ matches: true, addEventListener() {}, removeEventListener() {} }),
    document: { hidden: false, addEventListener() {}, removeEventListener() {} },
  })
  const { type: Scene, props } = scene.Background()
  const render = () => view.render(() => Scene(props))
  const animated = () => render().props.children[1].props.children[0][0].props.animated
  assert.equal(animated(), false, "keep the SVG while decoding")
  return { animated, resolve, reject, looper, downloads: () => downloads, unmount: view.unmount }
}

test("a failed texture decode keeps the static background", async () => {
  const view = await background()
  view.reject(new Error("broken texture"))
  await view.looper.loadLooperLine()
  assert.equal(view.animated(), false)
  assert.equal(view.downloads(), 1)
  view.unmount()
})

test("a decoded texture enables animation and is reused", async () => {
  const view = await background()
  view.resolve()
  await view.looper.loadLooperLine()
  assert.equal(view.animated(), true)
  await view.looper.loadLooperLine()
  assert.equal(view.downloads(), 1)
  view.unmount()
})

