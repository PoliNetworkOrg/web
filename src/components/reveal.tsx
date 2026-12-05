import { createElement, type HTMLAttributes, type ReactNode, type RefObject, useEffect, useRef } from "react"
import { useReducedMotion } from "@/utils/motion"
import { useRoutePathname } from "@/utils/use-route-pathname"

type RevealTag = "div" | "h2" | "p" | "ul" | "li" | "section"

const STAGGER_MS = 35

/** Lift blocks once as they approach the viewport. Content is visible throughout. */
function revealOnScroll(elements: Element[], y: number, delay: number) {
  const pending = elements.filter((el) => {
    const rect = el.getBoundingClientRect()
    return rect.top >= window.innerHeight && rect.height > 0
  })
  if (pending.length === 0) return

  const active = new Set<Animation>()
  const observer = new IntersectionObserver(
    (entries) => {
      let index = 0
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        if (!isIntersecting) continue
        observer.unobserve(target)
        // Fast scrolling or an anchor jump can put the block well inside the viewport in one frame.
        if (boundingClientRect.top < window.innerHeight - 24 || target.matches(":focus-within")) continue
        const animation = target.animate([{ translate: `0 ${y}px` }], {
          duration: 300,
          delay: delay * 1000 + Math.min(index++, 2) * STAGGER_MS,
          easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
          fill: "backwards",
        })
        active.add(animation)
        animation.onfinish = animation.oncancel = () => active.delete(animation)
      }
    },
    { rootMargin: "0px 0px 12px 0px" }
  )

  for (const el of pending) observer.observe(el)
  return () => {
    observer.disconnect()
    for (const animation of active) animation.cancel()
  }
}

/** Lifts its content the first time it scrolls into view. `delay` (seconds) staggers siblings. */
export function Reveal({
  as = "div",
  delay = 0,
  y = 10,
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
    return revealOnScroll([el], y, delay)
  }, [reduceMotion, delay, y])

  return createElement(as, { ref, className, "data-reveal": "" }, children)
}

/**
 * Like `Reveal`, for each direct child of the element: a section's heading, text and cards come in one after the
 * other, each as it reaches the screen.
 */
export function RevealGroup({
  as = "div",
  y = 10,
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
    return revealOnScroll(Array.from(el.children), y, 0)
  }, [reduceMotion, y])

  return createElement(as, { ref, ...props, "data-reveal": "" })
}

/** How deep the page reveal looks for blocks, through wrappers and into blocks too tall to move as one */
const MAX_DEPTH = 8

/** Whether a CSS transition on the element's transform would trail behind the reveal's frames (a card's hover lift) */
function transitionsTransform(el: Element) {
  const style = getComputedStyle(el)
  return (
    /transform|translate|all/.test(style.transitionProperty) &&
    style.transitionDuration.split(",").some((duration) => Number.parseFloat(duration) > 0)
  )
}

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
    const blocks = list && items.length > 1 && !items.some(transitionsTransform) ? items : [child]
    return blocks.flatMap((block) => {
      if (!straddles(block)) return [block]
      const inner = blocksOf(block, depth + 1)
      return inner.length > 1 ? inner : [block]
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
      .filter(
        (block) =>
          getComputedStyle(block).position !== "fixed" && !block.querySelector(".fixed") && !transitionsTransform(block)
      )
    return revealOnScroll(blocks, 10, 0)
  }, [pathname, reduceMotion, ref])
}
