import { animate, inView } from "motion/react"
import { createElement, type HTMLAttributes, type ReactNode, useEffect, useRef } from "react"
import { useReducedMotion } from "@/utils/motion"

type RevealTag = "div" | "h2" | "p" | "ul" | "li" | "section"

const SPRING = { type: "spring", visualDuration: 0.7, bounce: 0.15 } as const
/** Gap between elements that come into view together */
const STAGGER = 0.08

const onScreen = (el: Element) => {
  const rect = el.getBoundingClientRect()
  return rect.top < window.innerHeight && rect.bottom > 0
}

/**
 * Hides every element still below the fold and lifts it in when it scrolls into view, the first time only. The server
 * renders everything visible, so nothing is hidden without JavaScript, and what is already on screen never flashes.
 * Elements that arrive together (a row of cards, a section's blocks) follow one another by `STAGGER`.
 */
function revealOnScroll(elements: Element[], y: number, delay: number) {
  const pending = elements.filter((el) => !onScreen(el))
  if (pending.length === 0) return
  for (const el of pending) animate(el, { opacity: 0, y }, { duration: 0 })

  let batch = 0
  const stops = pending.map((el) =>
    inView(
      el,
      () => {
        animate(el, { opacity: 1, y: 0 }, { ...SPRING, delay: delay + batch++ * STAGGER })
        // Everything inView reports in one go runs in the same task: the next frame starts a new batch
        requestAnimationFrame(() => {
          batch = 0
        })
      },
      { margin: "0px 0px -8% 0px" }
    )
  )
  return () => {
    for (const stop of stops) stop()
    for (const el of pending) animate(el, { opacity: 1, y: 0 }, { duration: 0 })
  }
}

/** Fades and lifts its content in the first time it scrolls into view. `delay` (seconds) staggers siblings. */
export function Reveal({
  as = "div",
  delay = 0,
  y = 28,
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

  return createElement(as, { ref, className }, children)
}

/**
 * Like `Reveal`, for each direct child of the element: a section's heading, text and cards come in one after the
 * other, each as it reaches the screen.
 */
export function RevealGroup({
  as = "div",
  y = 28,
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

  return createElement(as, { ref, ...props })
}
