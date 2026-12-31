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
    exports, React: imports.react, queueMicrotask, ...globals,
    require(id) {
      assert.ok(id in imports, `Unexpected import: ${id}`)
      return imports[id]
    },
  })
  return exports
}

// Messages are out of scope here: a key reads as itself
const intl = { useTranslations: () => Object.assign((key) => key, { rich: (key) => key, has: () => true }) }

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

test("useInView forwards rootMargin and skips observing when disabled", async () => {
  const view = hooks()
  const observed = []
  const { useInView } = await load("../src/utils/motion.ts", { react: view.react }, {
    IntersectionObserver: class {
      constructor(_cb, options) { observed.push(options) }
      observe() {}
      disconnect() {}
    },
  })
  const ref = { current: {} }
  view.render(() => useInView(ref, { enabled: false, rootMargin: "600px 0px" }))
  assert.equal(observed.length, 0, "disabled observer must not instantiate IntersectionObserver")
  view.render(() => useInView(ref, { enabled: true, rootMargin: "600px 0px" }))
  assert.equal(observed.length, 1)
  assert.equal(observed[0].rootMargin, "600px 0px")
  view.unmount()
})

test("multiple vertical FillLines share one scroll listener and batch reads before writes", async () => {
  const listeners = new Map()
  const log = []
  const views = [hooks(), hooks()]
  let current
  const react = {
    createElement: (type, props, ...children) => ({ type, props: { ...props, children } }),
    useRef: (v) => current.react.useRef(v),
    useState: (v) => current.react.useState(v),
    useEffect: (fn, deps) => current.react.useEffect(fn, deps),
  }
  const { FillLine } = await load("../src/components/fill-line.tsx", {
    react,
    "@/lib/utils": { cn: (...classes) => classes.filter(Boolean).join(" ") },
    "@/utils/motion": { useInView: () => false, useReducedMotion: () => false },
  }, {
    window: {
      innerHeight: 1000,
      addEventListener: (type, fn) => {
        const set = listeners.get(type) ?? new Set()
        set.add(fn)
        listeners.set(type, set)
      },
      removeEventListener: (type, fn) => listeners.get(type)?.delete(fn),
    },
    requestAnimationFrame: (fn) => { fn(); return 0 },
    cancelAnimationFrame() {},
    matchMedia: () => assert.fail("direction='down' needs no media query"),
  })

  let scrollY = 0
  const mountLine = (view, id, top) => {
    current = view
    const node = view.render(() => FillLine({ direction: "down" }))
    node.props.ref.current = {
      getBoundingClientRect: () => {
        log.push(`read:${id}`)
        return { top: top - scrollY, height: 200 }
      },
      closest: () => null,
    }
    node.props.children[0].props.ref.current = {
      style: { setProperty: () => log.push(`write:${id}`) },
    }
    current = view
    view.render(() => FillLine({ direction: "down" }))
  }

  mountLine(views[0], "a", 500)
  mountLine(views[1], "b", 900)
  assert.deepEqual(log, [], "nothing is measured until every line has mounted")
  await Promise.resolve()
  assert.deepEqual(log, ["read:a", "read:b", "write:a", "write:b"], "lines mounting together are measured in one pass")
  assert.equal(listeners.get("scroll").size, 1, "all vertical lines must share one scroll listener")

  log.length = 0
  scrollY = 350
  for (const fn of listeners.get("scroll")) fn()
  assert.deepEqual(log, ["read:a", "read:b", "write:a", "write:b"], "all reads must precede all writes")

  // Scrolling again with no change in clamped progress performs zero writes
  log.length = 0
  for (const fn of listeners.get("scroll")) fn()
  assert.deepEqual(log, ["read:a", "read:b"], "unchanged progress must skip DOM writes")

  views[0].unmount()
  assert.equal(listeners.get("scroll").size, 1, "listener stays attached while one line remains")
  views[1].unmount()
  assert.equal(listeners.get("scroll").size, 0, "listener is removed when the last line unmounts")
})

// The timed reveal is the one of lines running across: down the page, a line follows the scroll (tested below)
async function timeline() {
  let current, now = 0, id = 0
  const frames = new Map(), list = {}
  const react = {
    createElement: (type, props, ...children) => ({ type, props: { ...props, children } }),
    useRef: value => current.react.useRef(value),
    useState: value => current.react.useState(value),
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
    matchMedia: () => ({ matches: true, addEventListener() {}, removeEventListener() {} }),
  })
  const flush = async () => { for (let i = 0; i < 6; i++) await Promise.resolve() }
  return {
    line() {
      const view = hooks()
      view.visible = false
      view.reduced = false
      let progress = 0
      const render = () => { current = view; return view.render(() => FillLine({ direction: "across" })) }
      const node = render()
      // The item the line leaves, which another layout's line can mark too
      const marks = new Set()
      const item = { toggleAttribute: (name, on) => { on ? marks.add(name) : marks.delete(name) } }
      node.props.ref.current = { closest: selector => selector === "ol" ? list : item }
      node.props.children[0].props.ref.current = { style: { setProperty: (_name, value) => { progress = Number(value) } } }
      return {
        value: () => progress,
        marks,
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

test("a line running down fills as the page scrolls through it, and empties on the way back", async () => {
  const view = hooks()
  const listeners = {}
  // A 200px track whose top is at y=500 of the page, in an 1000px viewport: the reading line is at 600
  let scrollY = 0
  let progress
  const { FillLine } = await load("../src/components/fill-line.tsx", {
    react: view.react,
    "@/lib/utils": { cn: (...classes) => classes.filter(Boolean).join(" ") },
    "@/utils/motion": { useInView: () => true, useReducedMotion: () => false },
  }, {
    window: {
      innerHeight: 1000,
      addEventListener: (type, fn) => { listeners[type] = fn },
      removeEventListener: (type) => { delete listeners[type] },
    },
    // runs the frame at once; 0, as if it had already been delivered
    requestAnimationFrame: fn => { fn(); return 0 },
    cancelAnimationFrame() {},
    matchMedia: () => assert.fail("a line that always runs down needs no media query"),
  })
  const render = () => view.render(() => FillLine({ direction: "down" }))
  const node = render()
  const item = () => {
    const attributes = new Set()
    return { attributes, toggleAttribute: (name, on) => { on ? attributes.add(name) : attributes.delete(name) } }
  }
  const left = item(), reached = item()
  left.nextElementSibling = reached
  node.props.ref.current = {
    getBoundingClientRect: () => ({ top: 500 - scrollY, height: 200 }),
    closest: selector => selector === "li" ? left : null,
  }
  // The items the line joins, for their tiles to light up
  const lit = () => [...left.attributes, ...reached.attributes].join(" ")
  node.props.children[0].props.ref.current = { style: { setProperty: (_name, value) => { progress = Number(value) } } }
  render()
  await Promise.resolve()
  assert.equal(progress, 0.5)
  assert.equal(lit(), "data-line-leaves")
  scrollY = 200; listeners.scroll()
  assert.equal(progress, 1)
  assert.equal(lit(), "data-line-leaves data-line-reached")
  scrollY = -50; listeners.scroll()
  assert.equal(progress, 0.25)
  assert.equal(lit(), "data-line-leaves")
  scrollY = -400; listeners.scroll()
  assert.equal(progress, 0)
  assert.equal(lit(), "")
  view.unmount()
})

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

test("a full line out of view leaves the marks to the line shown in its place, and marks again when it returns", async () => {
  const view = await timeline()
  const line = view.line()
  await line.enter()
  await view.tick(600)
  assert.equal(line.marks.size, 1)
  // The page narrows: the line running down, shown instead, hasn't started and clears the shared item
  line.marks.clear()
  await line.leave()
  assert.equal(line.marks.size, 0)
  assert.equal(line.value(), 1)
  await line.enter()
  assert.equal(line.marks.size, 1)
  line.unmount()
})

test("history navigation never reopens a previously open mobile menu", async () => {
  const view = hooks()
  let pathname = "/faq"
  const { MobileLayout } = await load("../src/components/header/mobile-layout.tsx", {
    react: view.react,
    "react-icons/fi": { FiMenu: "menu-icon", FiX: "close-icon" },
    "use-intl": intl,
    "@/components/glass": { Glass: "glass" },
    "@/components/language/language-switch": { LanguageList: "language-list" },
    "@/components/link": { Link: "link" },
    "@/lib/utils": { cn: (...classes) => classes.filter(Boolean).join(" ") },
    "@/utils/use-route-pathname": { useRoutePathname: () => pathname },
    "./constants": { isActiveHref: () => false },
    "./use-menu-items": { useMenuItems: () => [] },
    "./logo": { Logo: "logo" },
    "@/components/theme-button": { ThemeButton: "theme-button" },
  }, {
    document: { addEventListener() {}, removeEventListener() {} },
  })
  const render = () => view.render(() => MobileLayout({}))
  // after the logo and the theme button
  const toggle = tree => tree.props.children[0].props.children[2]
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
    "use-intl": intl,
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
