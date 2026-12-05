import { createElement, type HTMLAttributes, type ReactNode, type RefObject, useEffect, useRef } from "react"
import { useReducedMotion } from "@/utils/motion"
import { useRoutePathname } from "@/utils/use-route-pathname"

type RevealTag = "div" | "h2" | "p" | "ul" | "li" | "section"

const DURATION_MS = 900
/** A long, soft ease-out: the block settles instead of stopping */
const EASING = "cubic-bezier(0.16, 1, 0.3, 1)"
const BLUR_PX = 10
/** Gap between blocks that reach the screen together, and how many of them it adds up for */
const STAGGER_MS = 80
const MAX_STAGGER = 4
const DEFAULT_Y = 24

/** Hold the block invisible until it reaches the screen. Both keyframes: a lone one would be the end state */
const HIDDEN: Keyframe[] = [{ opacity: 0 }, { opacity: 0 }]

/**
 * From blurred, transparent and a little low to the block's own style. Only the first keyframe is given (`offset: 0`),
 * so the browser ends on the element's underlying values: a block that has its own opacity or transform keeps it.
 * `transform`, not `translate`: the cards' hover lift transitions `translate`, and the two compose instead of fighting.
 */
const enterFrom = (y: number): Keyframe[] => [
  { opacity: 0, transform: `translateY(${y}px)`, filter: `blur(${BLUR_PX}px)`, offset: 0 },
]

/**
 * Hide the blocks still below the fold, then bring each in from blur as it scrolls into view, the first time only. The
 * server renders everything visible, so nothing is hidden without JavaScript, and what is already on screen never
 * flashes. Only `opacity`, `transform` and `filter` move, which the compositor animates without layout or paint.
 */
function revealOnScroll(elements: Element[], y: number, delay: number) {
  // Every position first, then every write: interleaving them would lay the page out once per block
  const pending = elements.filter((el) => {
    const rect = el.getBoundingClientRect()
    return rect.top >= window.innerHeight && rect.height > 0
  })
  if (pending.length === 0) return

  const holds = new Map(pending.map((el) => [el, el.animate(HIDDEN, { duration: 0, fill: "forwards" })]))
  const running = new Set<Animation>()

  const observer = new IntersectionObserver(
    (entries) => {
      let index = 0
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        observer.unobserve(target)
        holds.get(target)?.cancel()
        holds.delete(target)
        // Reached by the keyboard: show it at once, the focus ring shouldn't fade in
        if (target.matches(":focus-within")) continue
        const animation = target.animate(enterFrom(y), {
          duration: DURATION_MS,
          delay: delay * 1000 + Math.min(index++, MAX_STAGGER) * STAGGER_MS,
          easing: EASING,
          fill: "backwards",
        })
        running.add(animation)
        animation.onfinish = animation.oncancel = () => running.delete(animation)
      }
    },
    // A little inside the bottom edge, so the block is seen arriving rather than already half done
    { rootMargin: "0px 0px -6% 0px" }
  )

  for (const el of pending) observer.observe(el)
  return () => {
    observer.disconnect()
    for (const hold of holds.values()) hold.cancel()
    for (const animation of running) animation.cancel()
  }
}

/**
 * Glass (`backdrop-filter`) blurs what is behind it only up to the nearest ancestor with an opacity below 1 or a
 * filter: while a block around a glass button faded in, the button would show a flat fill, then snap to glass at the
 * end. Such blocks are split down to the glass itself, whose own opacity doesn't cut it off.
 */
const GLASS = '[class*="backdrop-blur-"]:not([class~="backdrop-blur-none"])'

function aroundGlass(el: Element): Element[] {
  if (el.matches(GLASS) || !el.querySelector(GLASS) || el.children.length === 0) return [el]
  return Array.from(el.children).flatMap(aroundGlass)
}

/** Brings its content in from blur the first time it scrolls into view. `delay` (seconds) staggers siblings. */
export function Reveal({
  as = "div",
  delay = 0,
  y = DEFAULT_Y,
  className,
  children,
}: {
  as?: RevealTag
  delay?: number
  y?: number
  className?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLElement>(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el || reduceMotion) return
    return revealOnScroll(aroundGlass(el), y, delay)
  }, [reduceMotion, delay, y])

  return createElement(as, { ref, className, "data-reveal": "" }, children)
}

/**
 * Like `Reveal`, for each direct child of the element: a section's heading, text and cards come in one after the
 * other, each as it reaches the screen.
 */
export function RevealGroup({
  as = "div",
  y = DEFAULT_Y,
  ...props
}: HTMLAttributes<HTMLElement> & {
  as?: RevealTag
  y?: number
}) {
  const ref = useRef<HTMLElement>(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el || reduceMotion) return
    return revealOnScroll(Array.from(el.children).flatMap(aroundGlass), y, 0)
  }, [reduceMotion, y])

  return createElement(as, { ref, ...props, "data-reveal": "" })
}

/** How deep the page reveal looks for blocks, through wrappers and into blocks too tall to move as one */
const MAX_DEPTH = 8

/** Whether the element runs past the bottom of the screen from on it, or is taller than the screen */
function straddles(el: Element) {
  const rect = el.getBoundingClientRect()
  return (rect.top < window.innerHeight && rect.bottom > window.innerHeight) || rect.height > window.innerHeight
}

/** Traverse layout wrappers and split tall blocks so content below the fold can enter on its own. */
function blocksOf(el: Element, depth = 0): Element[] {
  if (depth > MAX_DEPTH || el.closest("[data-reveal]")) return []
  const children = Array.from(el.children)
  if (el.matches('[data-slot="carousel"]') || children.length === 0) return [el]
  if (children.length === 1 && children[0]) return blocksOf(children[0], depth + 1)
  return children.flatMap((child) => {
    if (child.matches("[data-reveal], script, style, link, meta")) return []
    if (child.matches('[data-slot="carousel"]')) return [child]
    if (child.tagName === "SECTION" || child.querySelector(":scope > section, [data-reveal]"))
      return blocksOf(child, depth + 1)
    const items = Array.from(child.children)
    const list = child.tagName === "UL" || child.tagName === "OL"
    const blocks = list && items.length > 1 ? items : [child]
    return blocks.flatMap((block) => {
      if (!straddles(block)) return aroundGlass(block)
      const inner = blocksOf(block, depth + 1)
      return inner.length > 1 ? inner : aroundGlass(block)
    })
  })
}

/** Add scroll reveals to content outside explicit Reveal and RevealGroup components. */
export function usePageReveal(ref: RefObject<HTMLElement | null>) {
  const pathname = useRoutePathname()
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const root = ref.current
    if (!root || reduceMotion) return
    const mains = root.querySelectorAll("main")
    const regions = mains.length > 0 ? Array.from(mains) : [root]
    const blocks = regions
      .flatMap((region) => blocksOf(region))
      .filter((block) => getComputedStyle(block).position !== "fixed" && !block.querySelector(".fixed"))
    return revealOnScroll(blocks, DEFAULT_Y, 0)
  }, [pathname, reduceMotion, ref])
}
