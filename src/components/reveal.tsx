import { animate, inView } from "motion/react"
import { createElement, type ReactNode, useEffect, useRef } from "react"
import { useReducedMotion } from "@/utils/motion"

type RevealTag = "div" | "h2" | "p" | "ul" | "li"

/**
 * Fades and lifts its content in the first time it scrolls into view. The server renders it visible, so nothing is
 * hidden without JavaScript: after hydration only what is still below the fold is hidden, then revealed. Content
 * already on screen stays put, so there is no flash. `delay` (seconds) staggers siblings. With reduced motion it
 * never moves.
 */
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
    const rect = el.getBoundingClientRect()
    if (rect.top < window.innerHeight && rect.bottom > 0) return

    animate(el, { opacity: 0, y }, { duration: 0 })
    const stop = inView(
      el,
      () => {
        animate(el, { opacity: 1, y: 0 }, { type: "spring", visualDuration: 0.7, bounce: 0.15, delay })
      },
      { amount: 0.2 }
    )
    return () => {
      stop()
      animate(el, { opacity: 1, y: 0 }, { duration: 0 })
    }
  }, [reduceMotion, delay, y])

  return createElement(as, { ref, className }, children)
}
