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
    .replace(/^import\s+\*\s+as\s+(\w+)\s+from\s*"([^"]+)";?/gm, (_, name, id) => `const ${name} = require("${id}");`)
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

async function timeline() {
  let current, now = 0, id = 0
  const frames = new Map(), list = {}
  const react = {
    createElement: (type, props, ...children) => ({ type, props: { ...props, children } }),
    useRef: value => current.react.useRef(value),
    useEffect: (fn, deps) => current.react.useEffect(fn, deps),
  }
  const { FillLine } = await load("../src/components/fill-line.tsx", {
    react,
    "@/lib/utils": { cn: (...classes) => classes.filter(Boolean).join(" ") },
    "@/utils/motion": { useInView: (_ref, options) => {
      if (current.visible) current.seen = true
      return options?.once ? current.seen ?? false : current.visible
    }, useReducedMotion: () => current.reduced },
  }, {
    performance: { now: () => now },
    requestAnimationFrame: fn => { frames.set(++id, fn); return id },
    cancelAnimationFrame: id => frames.delete(id),
  })
  const flush = async () => { for (let i = 0; i < 6; i++) await Promise.resolve() }
  return {
    line() {
      const view = hooks()
      view.visible = false
      view.reduced = false
      let progress = 0
      const render = () => { current = view; return view.render(() => FillLine({ direction: "down" })) }
      const node = render()
      node.props.ref.current = { closest: () => list }
      node.props.children[0].props.ref.current = { style: { setProperty: (_name, value) => { progress = Number(value) } } }
      return {
        value: () => progress,
        async enter() { view.visible = true; render(); await flush() },
        async leave() { view.visible = false; render(); await flush() },
        async reduce(value) { view.reduced = value; render(); await flush() },
        render,
        unmount: view.unmount,
      }
    },
    async tick(ms) {
      now += ms
      const pending = [...frames.values()]
      frames.clear()
      for (const fn of pending) fn(now)
      await flush()
    },
  }
}

test("timeline segments start when seen and stay full, without an offscreen clock", async () => {
  const view = await timeline()
  const first = view.line(), later = view.line()
  await first.enter()
  await view.tick(600)
  assert.equal(first.value(), 1)
  assert.equal(later.value(), 0)
  await view.tick(10_000)
  await later.enter()
  await view.tick(300)
  assert.ok(later.value() > 0 && later.value() < 1)
  await view.tick(300)
  later.render()
  assert.equal(later.value(), 1)
  first.unmount(); later.unmount()
})

test("visible timeline segments fill in sequence and cancellation releases the queue", async () => {
  const view = await timeline()
  const first = view.line(), second = view.line()
  await first.enter(); await second.enter()
  await view.tick(300)
  assert.ok(first.value() > 0)
  assert.equal(second.value(), 0)
  first.unmount()
  await view.tick(0)
  await view.tick(600)
  assert.equal(second.value(), 1)
  second.unmount()
})

test("reduced motion completes timeline segments and turning it off never empties them", async () => {
  const view = await timeline()
  const line = view.line()
  await line.enter()
  await view.tick(100)
  await line.reduce(true)
  assert.equal(line.value(), 1)
  await line.reduce(false)
  assert.equal(line.value(), 1)
  line.unmount()
})

test("history navigation never reopens a previously open mobile menu", async () => {
  const view = hooks()
  let pathname = "/faq"
  const { MobileLayout } = await load("../src/components/header/mobile-layout.tsx", {
    react: view.react,
    "react-icons/fi": { FiMenu: "menu-icon", FiX: "close-icon" },
    "@/components/glass": { Glass: "glass" },
    "@/components/link": { Link: "link" },
    "@/lib/utils": { cn: (...classes) => classes.filter(Boolean).join(" ") },
    "@/utils/use-route-pathname": { useRoutePathname: () => pathname },
    "./constants": { headerMenuItems: [], isActiveHref: () => false },
    "./logo": { Logo: "logo" },
  }, {
    document: { addEventListener() {}, removeEventListener() {} },
  })
  const render = () => view.render(() => MobileLayout({}))
  const toggle = tree => tree.props.children[0].props.children[1]
  toggle(render()).props.onClick()
  assert.equal(toggle(render()).props["aria-expanded"], true)
  pathname = "/storia"
  assert.equal(toggle(render()).props["aria-expanded"], false)
  pathname = "/faq"
  assert.equal(toggle(render()).props["aria-expanded"], false)
  view.unmount()
})

test("offscreen lines pause active work and leave the queue until visible again", async () => {
  const view = await timeline()
  const first = view.line(), queued = view.line()
  await first.enter(); await queued.enter()
  await view.tick(200)
  const partial = first.value()
  await queued.leave(); await first.leave()
  await view.tick(10_000)
  assert.equal(first.value(), partial)
  assert.equal(queued.value(), 0)
  await first.enter()
  assert.equal(first.value(), partial)
  await view.tick(600)
  assert.equal(first.value(), 1)
  assert.equal(queued.value(), 0)
  await queued.enter(); await view.tick(600)
  assert.equal(queued.value(), 1)
  first.unmount(); queued.unmount()
})

test("closing accordion answers become inert before the exit animation ends", async () => {
  const view = hooks()
  const { AccordionContent } = await load("../src/components/accordion-list/accordion-content.tsx", {
    react: view.react,
    "@radix-ui/react-accordion": { Content: "content" },
    "@/lib/utils": { cn: (...classes) => classes.filter(Boolean).join(" ") },
  })
  const tree = AccordionContent({ children: "answer" })
  assert.equal(tree.props.asChild, true)
  const child = tree.props.children[0]
  assert.equal(child.type({ "data-state": "closed" }).props.inert, true)
  assert.equal(child.type({ "data-state": "open" }).props.inert, false)
  assert.equal(child.type({ "data-state": "open", inert: true }).props.inert, true)
})

test("the path pauses outside the viewport and resumes without clearing completed steps", async () => {
  const view = hooks()
  let visible = false, seen = false, id = 0
  const timers = new Map()
  const { PathSection } = await load("../src/components/chi-siamo/path-section.tsx", {
    react: view.react,
    "motion/react": { MotionConfig: "motion-config", motion: { span: "span" },
      useInView: (_ref, options) => {
        if (visible) seen = true
        return options?.once ? seen : visible
      },
    },
    "react-icons/fi": { FiBook: "book", FiClipboard: "clipboard", FiFileText: "file", FiGift: "gift", FiUser: "user", FiUserCheck: "check" },
    "@/components/glass": { Glass: "glass" },
    "@/components/gradient-icon": { GradientIcon: "icon" },
    "@/components/layout/page": { CONTAINER: "", SECTION_LEAD: "", SECTION_TITLE: "" },
    "@/lib/utils": { cn: (...classes) => classes.filter(Boolean).join(" ") },
    "@/utils/motion": { useReducedMotion: () => false },
  }, {
    setTimeout: fn => { timers.set(++id, fn); return id },
    clearTimeout: id => timers.delete(id),
    // From lg the path runs across and plays on its own
    matchMedia: () => ({ matches: true, addEventListener() {}, removeEventListener() {} }),
  })
  const render = () => view.render(() => PathSection())
  const tick = () => { const pending = [...timers.values()]; timers.clear(); for (const fn of pending) fn(); render() }
  const step = () => render().props.children[1].props.children[0].props.children[0].props.children[0]
    .filter(node => node.props.children[1].props.children[0].props.className.includes("border-white bg-white/70")).length - 1
  render(); visible = true; render(); tick()
  assert.equal(step(), 1)
  visible = false; render(); tick(); tick()
  assert.equal(step(), 1)
  assert.equal(timers.size, 0)
  visible = true; render(); tick()
  assert.equal(step(), 2)
  view.unmount()
})

test("on phones the path follows the scroll both ways", async () => {
  const view = hooks()
  const listeners = {}
  // Icons 200px apart, from y=100 of the page; the reading line is at 60% of an 1000px viewport
  let scrollY = 0
  const icon = (index) => ({ getBoundingClientRect: () => ({ top: 100 + index * 200 - scrollY, height: 0 }) })
  const bar = () => { const style = new Map(); return { style: { setProperty: (k, v) => style.set(k, v) }, fill: () => style.get("--fill") } }
  const { PathSection } = await load("../src/components/chi-siamo/path-section.tsx", {
    react: view.react,
    "motion/react": { MotionConfig: "motion-config", motion: { span: "span" }, useInView: () => true },
    "react-icons/fi": { FiBook: "book", FiClipboard: "clipboard", FiFileText: "file", FiGift: "gift", FiUser: "user", FiUserCheck: "check" },
    "@/components/glass": { Glass: "glass" },
    "@/components/gradient-icon": { GradientIcon: "icon" },
    "@/components/layout/page": { CONTAINER: "", SECTION_LEAD: "", SECTION_TITLE: "" },
    "@/lib/utils": { cn: (...classes) => classes.filter(Boolean).join(" ") },
    "@/utils/motion": { useReducedMotion: () => false },
  }, {
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    window: {
      innerHeight: 1000,
      addEventListener: (type, fn) => { listeners[type] = fn },
      removeEventListener: (type) => { delete listeners[type] },
    },
    // runs the frame at once; 0, as if it had already been delivered (a browser's frame comes after the call returns)
    requestAnimationFrame: (fn) => { fn(); return 0 },
    cancelAnimationFrame() {},
    setTimeout: () => assert.fail("the path follows the scroll on phones, not a timer"),
    clearTimeout() {},
  })
  const items = (tree) => tree.props.children[1].props.children[0].props.children[0].props.children[0]
  const bars = []
  // the fake renderer doesn't call refs: hand each step's icon and bar its element, as React would
  const attach = (tree) => items(tree).forEach((item, index) => {
    item.props.children[1].props.ref(icon(index))
    if (item.props.children[0]) item.props.children[0].props.children[0].props.ref((bars[index] ??= bar()))
  })
  const lit = (tree) => items(tree).filter((item) => item.props.children[1].props.children[0].props.className.includes("border-white bg-white/70")).length
  const scrollTo = (y) => { scrollY = y; listeners.scroll(); return view.render(() => PathSection()) }

  // first render (the media query is read in an effect), then the scroll mode with its refs attached
  view.render(() => PathSection())
  attach(view.render(() => PathSection()))
  listeners.scroll()
  // line at 600: icons at 100, 300 and 500 are reached, the line to the fourth (700) is half full
  let tree = scrollTo(0)
  assert.equal(lit(tree), 3)
  assert.equal(bars[2].fill(), "0.5")
  assert.equal(bars[3].fill(), "0")
  tree = scrollTo(600)
  assert.equal(lit(tree), 6)
  assert.equal(bars[4].fill(), "1")
  // back up (icons at 50, 250, 450, 650): the steps and the lines empty again
  tree = scrollTo(50)
  assert.equal(lit(tree), 3)
  assert.equal(bars[2].fill(), "0.75")
  assert.equal(bars[3].fill(), "0")
  view.unmount()
})

test("typing preserves manual tab scrolling while a new selection reveals its tab", async () => {
  const view = hooks()
  let value = "first", queries = 0
  const scroller = {
    scrollWidth: 1000, clientWidth: 300, scrollLeft: 150, firstElementChild: {},
    addEventListener() {}, removeEventListener() {},
    getBoundingClientRect: () => ({ left: 0, right: 300 }),
    querySelector() { queries++; return { getBoundingClientRect: () => ({ left: -150, right: -50 }) } },
  }
  const { TabsList } = await load("../src/components/tabs/tabs-list.tsx", {
    react: { ...view.react, useRef: () => view.react.useRef(scroller) },
    "@radix-ui/react-tabs": { List: "list" },
    "react-icons/fi": { FiChevronLeft: "chevron-left", FiChevronRight: "chevron-right" },
    "@/lib/utils": { cn: (...classes) => classes.filter(Boolean).join(" ") },
    "../glass": { Glass: "glass" },
    "./tabs": { useTabsState: () => ({ value }) },
  }, {
    ResizeObserver: class { observe() {} disconnect() {} },
  })
  const render = () => view.render(() => TabsList({ children: [] }))
  render()
  assert.equal(queries, 1)
  // The tabs overflow: the arrows mount and narrow the strip, so the selected tab is aligned again
  render()
  assert.equal(queries, 2)
  scroller.scrollLeft = 400
  render()
  assert.equal(queries, 2)
  assert.equal(scroller.scrollLeft, 400)
  value = "next"
  render()
  assert.equal(queries, 3)
  assert.ok(scroller.scrollLeft < 400)
  view.unmount()
})
