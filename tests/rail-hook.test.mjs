import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { runInNewContext } from "node:vm"
import { transformWithOxc } from "vite"
import * as physics from "../src/utils/rail-physics.ts"

/** A row of 300px items, 12px apart, in a window of 336px: the real hook on simulated scrolling, pointers and frames */
async function mountRail({ reduced = false, items = 5, first, glide = 0.12, itemWidth = 300, rectWidth } = {}) {
  const source = readFileSync(new URL("../src/utils/rail.ts", import.meta.url), "utf8")
  const { code } = await transformWithOxc(source, "rail.ts", { target: "es2022" })
  const compiled = code
    .replace(/^import\s+\{([^}]*)\}\s*from\s*"([^"]+)";?/gm, (_, list, id) => `const {${list}} = require("${id}");`)
    .replace(/^export\s+function\s+(\w+)/gm, "exports.$1 = $1;\nfunction $1")

  class HTMLElement {
    listeners = new Map()
    style = {}
    dataset = {}
    addEventListener(type, handler) {
      this.listeners.set(type, handler)
    }
    removeEventListener(type, handler) {
      assert.equal(this.listeners.get(type), handler, `${type} must be removed with the handler it was added with`)
      this.listeners.delete(type)
    }
    setPointerCapture() {}
  }
  const item = Object.assign(new HTMLElement(), {
    offsetWidth: Math.round(itemWidth),
    ...(rectWidth !== undefined ? { getBoundingClientRect: () => ({ width: rectWidth }) } : {}),
  })
  const list = Object.assign(new HTMLElement(), { firstElementChild: item })
  const stepWidth = itemWidth + 12
  const scroller = Object.assign(new HTMLElement(), {
    clientWidth: 336,
    scrollWidth: 24 + items * stepWidth,
    scrollLeft: 0,
  })

  let now = 1000
  let frames = []
  const state = {}
  const observed = new Map()
  const cleanups = []
  const exports = {}
  runInNewContext(compiled, {
    exports,
    HTMLElement,
    performance: { now: () => now },
    getComputedStyle: () => ({ columnGap: "12px", width: `${itemWidth}px` }),
    requestAnimationFrame: (callback) => frames.push(callback),
    cancelAnimationFrame: (id) => {
      if (id) frames[id - 1] = () => {}
    },
    ResizeObserver: class {
      constructor(measure) {
        this.measure = measure
      }
      observe(element) {
        observed.set(element, this.measure)
        this.measure()
      }
      disconnect() {}
    },
    require: (id) => {
      if (id === "@/utils/motion") return { useReducedMotion: () => reduced }
      if (id === "@/utils/rail-physics") return physics
      return {
        useRef: (current) => ({ current }),
        useCallback: (callback) => callback,
        useState: (value) => [value, (next) => Object.assign(state, typeof next === "number" ? { index: next } : {})],
        useEffect: (effect) => cleanups.push(effect()),
      }
    },
  })
  const rail = exports.useRail({ scroller: { current: scroller }, list: { current: list }, glide, first, onFrame() {} })
  const send = (type, event = {}) => {
    const prevented = { default: false, propagation: false }
    scroller.listeners.get(type)?.({
      pointerId: 1,
      pointerType: "mouse",
      button: 0,
      timeStamp: now,
      preventDefault: () => (prevented.default = true),
      stopPropagation: () => (prevented.propagation = true),
      ...event,
    })
    return prevented
  }
  /** Runs animation frames until nothing asks for another, and says how many it took */
  const settle = () => {
    let count = 0
    while (frames.length && count < 400) {
      const due = frames
      frames = []
      now += 16
      for (const frame of due) frame(now)
      count++
    }
    return count
  }
  const drag = (distance, { steps = 6, every = 16, hold = 0, ...event } = {}) => {
    send("pointerdown", { clientX: 200, ...event })
    for (let i = 1; i <= steps; i++) {
      now += every
      send("pointermove", { clientX: 200 + (distance * i) / steps, ...event })
    }
    now += hold
    send("pointerup", { clientX: 200 + distance, ...event })
  }
  return { rail, scroller, list, observed, send, settle, drag, wait: (ms) => (now += ms), unmount: () => cleanups.map((run) => run?.()) }
}

test("a row never moves by itself", async () => {
  const { scroller, settle, wait } = await mountRail()
  assert.ok(settle() < 5, "after the first measure no frame asks for another")
  wait(60_000)
  assert.equal(settle(), 0)
  assert.equal(scroller.scrollLeft, 0)
})

test("a mouse drag moves the row, lands on an item and doesn't open the link under it", async () => {
  const { scroller, send, settle, drag } = await mountRail()
  settle()
  drag(-180)
  assert.equal(scroller.scrollLeft, 180)
  assert.deepEqual(send("click"), { default: true, propagation: true })
  settle()
  assert.equal(scroller.scrollLeft, 312)
  assert.equal(scroller.style.scrollSnapType, "", "at rest the browser snaps again")
  assert.equal(send("click").default, false, "the next click is a click")
})

test("a drag held still before letting go has no speed left: it lands on the nearest item", async () => {
  const { scroller, settle, drag } = await mountRail()
  settle()
  drag(-150, { hold: 100 })
  settle()
  assert.equal(scroller.scrollLeft, 0)
})

test("a press that barely moves is still a click", async () => {
  const { scroller, send, drag } = await mountRail()
  drag(-3)
  assert.equal(scroller.scrollLeft, 0)
  assert.equal(send("click").default, false)
})

test("a finger is left to the browser, and takes over from a movement under way", async () => {
  const { rail, scroller, settle, drag, send } = await mountRail()
  settle()
  drag(-180, { pointerType: "touch" })
  assert.equal(scroller.scrollLeft, 0)
  rail.goTo(3)
  assert.equal(scroller.style.scrollSnapType, "none")
  send("pointerdown", { pointerType: "touch" })
  assert.equal(scroller.style.scrollSnapType, "")
  settle()
  assert.equal(scroller.scrollLeft, 0, "nothing pulls against the finger")
})

test("pressing next again before the row stops adds up", async () => {
  const { rail, scroller, settle } = await mountRail()
  settle()
  for (let i = 0; i < 3; i++) rail.goBy(1)
  settle()
  assert.equal(scroller.scrollLeft, 3 * 312)
  for (let i = 0; i < 9; i++) rail.goBy(1)
  settle()
  assert.equal(scroller.scrollLeft, 4 * 312, "and stops at the last item")
})

test("a row can open on an item other than the first", async () => {
  const { scroller } = await mountRail({ first: 2 })
  assert.equal(scroller.scrollLeft, 2 * 312)
})

test("with reduced motion the row is at once where it was asked to go", async () => {
  const { rail, scroller } = await mountRail({ reduced: true })
  rail.goTo(2)
  assert.equal(scroller.scrollLeft, 2 * 312)
})

test("a thrown row slows down from the first frame, however far it goes", () => {
  for (const glide of [0.12, 0.45]) {
    const stiffness = physics.thrownStiffness(glide)
    let speed = 2000
    for (let time = 0.016; time < 1; time += 0.016) {
      const { velocity } = physics.springAt(0, 2000 * glide, 2000, time, stiffness)
      assert.ok(velocity <= speed + 1, `${velocity} after ${speed} at ${time}s with a glide of ${glide}`)
      speed = velocity
    }
  }
})

test("fractional computed widths are kept and transforms do not affect measurement", async () => {
  const { rail, scroller } = await mountRail({ reduced: true, itemWidth: 300.5, rectWidth: 279 })
  rail.goTo(2)
  assert.equal(scroller.scrollLeft, 2 * 312.5)
})

test("leaving the page removes every listener", async () => {
  const { scroller, unmount } = await mountRail()
  assert.ok(scroller.listeners.size > 5)
  unmount()
  assert.equal(scroller.listeners.size, 0)
})

test("scroll frames reuse cached geometry instead of re-reading scrollWidth and clientWidth", async () => {
  const { scroller, send, settle } = await mountRail()
  settle()
  let widthReads = 0
  const scrollWidth = scroller.scrollWidth
  const clientWidth = scroller.clientWidth
  Object.defineProperty(scroller, "scrollWidth", { get: () => { widthReads++; return scrollWidth } })
  Object.defineProperty(scroller, "clientWidth", { get: () => { widthReads++; return clientWidth } })
  scroller.scrollLeft = 120
  send("scroll")
  settle()
  assert.equal(widthReads, 0, "paint must not read scrollWidth or clientWidth during scroll frames")
})

test("a row that gets more items can be scrolled to its new end", async () => {
  const { rail, scroller, list, observed, settle } = await mountRail({ items: 2 })
  settle()
  scroller.scrollWidth = 24 + 6 * 312
  // The window of the row is as wide as before: only the list has changed
  observed.get(list)()
  rail.goTo(4)
  settle()
  assert.equal(scroller.scrollLeft, 4 * 312)
})
