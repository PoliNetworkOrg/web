import type { SceneShape } from "./scene"

/** Shapes further than this (px) from the viewport are not updated */
const MARGIN = 200
/** Time constant (s) of the scroll smoothing, gives scroll-driven motion some inertia */
const SCROLL_INERTIA = 0.15
/** Duration (ms) of the fade-in of the motion, so the first frame doesn't jump from the server-rendered layout */
const INTRO = 1500
/** For this long (ms) after a scene starts the scroll isn't smoothed: navigating or restoring the scroll position jumps */
const SETTLE = 300

/** The intro only plays once, on the first page load: later pages are rendered on the client, directly in place */
let introStart: number | undefined

/** How many layers are holding the background still */
let holds = 0

/**
 * Freezes the background where it is until the returned function is called, once. For a layer that blurs the whole page (the
 * PDF viewer's dialog): shapes moving under it would have the blur computed again on every frame, for a motion nobody
 * can see through it.
 */
export function holdBackgroundMotion() {
  holds++
  return () => {
    holds--
  }
}

const wave = (t: number, period: number, phase: number) => Math.sin(2 * Math.PI * (t / period + phase))
const smoothstep = (x: number) => {
  const c = Math.min(1, Math.max(0, x))
  return c * c * (3 - 2 * c)
}

/**
 * Animates the background from a single `requestAnimationFrame` loop, the
 * same way in every browser. Each shape gets a passive drift/sway/breathing
 * and, based on how far it has travelled through the viewport, a parallax
 * offset and a small rotation. Loopers also open their fan while scrolling
 * past them. Only `transform`s are touched, so nothing is repainted.
 *
 * `scene` children must match the order of `getShapes()`, each being
 * `layout box > motion > content`. The loop runs once for the life of the scene: shapes added later (a taller page
 * gets more segments) are picked up as they are mounted, so the shapes already placed never lose their transform.
 * An `IntersectionObserver` limits the per-frame work to the shapes near the viewport; a box it hasn't reported on
 * yet (every box on the first frame, a new one afterwards) is placed anyway, so nothing shows up out of place.
 */
export function animateScene(scene: HTMLElement, getShapes: () => SceneShape[]) {
  let scroll = window.scrollY
  let last = performance.now()
  const start = last
  introStart ??= start
  const introFrom = introStart

  /** Boxes near the viewport, and boxes the observer hasn't reported on yet */
  const active = new Set<HTMLElement>()
  const index = new Map<HTMLElement, number>()
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const box = entry.target as HTMLElement
        if (entry.isIntersecting && entry.boundingClientRect.height > 0) active.add(box)
        else active.delete(box)
      }
    },
    { rootMargin: `${MARGIN}px` }
  )
  const sync = () => {
    const seen = new Set<HTMLElement>()
    for (const [i, box] of (Array.from(scene.children) as HTMLElement[]).entries()) {
      seen.add(box)
      if (!index.has(box)) {
        observer.observe(box)
        active.add(box)
      }
      index.set(box, i)
    }
    for (const box of index.keys()) {
      if (seen.has(box)) continue
      observer.unobserve(box)
      index.delete(box)
      active.delete(box)
    }
  }
  sync()
  // Delivered as a microtask, before the next frame: a new box is placed in the same frame it is first painted
  const mutations = new MutationObserver(sync)
  mutations.observe(scene, { childList: true })

  /** Time (ms) spent held: taken out of the animation's clock, so the shapes resume from where they stopped */
  let held = 0
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick)
    if (holds > 0) {
      held += now - last
      last = now
      return
    }
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    if (now - start < SETTLE) scroll = window.scrollY
    else scroll += (window.scrollY - scroll) * (1 - Math.exp(-dt / SCROLL_INERTIA))
    if (active.size === 0) return

    const shapes = getShapes()
    const t = (now - held) / 1000
    const intro = smoothstep((now - held - introFrom) / INTRO)
    const viewport = window.innerHeight
    const scrollOffset = window.scrollY - scroll
    // Read every nearby layout box before updating any animated child: interleaving them would force a style flush
    // per shape. The boxes themselves are never transformed, so their rects don't depend on the animation.
    const positions = []
    for (const box of active) {
      const shape = shapes[index.get(box) ?? -1]
      if (shape) positions.push({ box, shape, rect: box.getBoundingClientRect() })
    }
    for (const { box, shape, rect } of positions) {
      const motion = box.firstElementChild as HTMLElement | null
      if (!motion) continue
      const top = rect.top + scrollOffset
      const height = rect.height
      // 0 when the shape enters from the bottom of the viewport, 1 when it leaves from the top
      const progress = Math.min(1, Math.max(0, (viewport - top) / (viewport + height)))

      const x = shape.driftX * wave(t, shape.periodX, shape.phase)
      const y = shape.driftY * wave(t, shape.periodY, shape.phase + 0.25) + shape.depth * (1 - 2 * progress)
      const rotate = shape.sway * wave(t, shape.periodSway, shape.phase + 0.5) + shape.spin * (progress - 0.5)
      const scale = shape.breathe * wave(t, shape.periodY, shape.phase + 0.25)
      motion.style.transform = `translate3d(${x * intro}px, ${y * intro}px, 0) rotate(${rotate * intro}deg) scale(${1 + scale * intro})`

      if (shape.variant === "looper") {
        // tight when entering the viewport, wide when leaving it
        const spread = shape.spread * (2 * smoothstep(progress) - 1) + shape.fan * wave(t, shape.periodFan, shape.phase)
        const lines = motion.firstElementChild?.children ?? []
        const middle = (lines.length - 1) / 2
        for (let j = 0; j < lines.length; j++) {
          // The static fan already supplies its base rotation via CSS transform.
          ;(lines[j] as HTMLElement).style.rotate = `${(j - middle) * spread * intro}deg`
        }
      }
    }
  }

  let frame = 0
  tick(start)
  return () => {
    mutations.disconnect()
    observer.disconnect()
    cancelAnimationFrame(frame)
    const boxes = scene.children as HTMLCollectionOf<HTMLElement>
    for (const box of boxes) {
      const motion = box.firstElementChild as HTMLElement | null
      if (!motion) continue
      motion.style.removeProperty("transform")
      const lines = motion.firstElementChild?.children as HTMLCollectionOf<HTMLElement> | undefined
      if (!lines) continue
      for (const line of lines) line.style.removeProperty("rotate")
    }
  }
}
