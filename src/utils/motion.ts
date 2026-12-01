import { type RefObject, useEffect, useState, useSyncExternalStore } from "react"

/**
 * Small stand-ins for the `motion` hooks, for components that only need to know whether to move: importing them
 * doesn't pull the animation library into the page.
 */

const REDUCE = "(prefers-reduced-motion: reduce)"

const subscribeReduced = (onChange: () => void) => {
  const media = matchMedia(REDUCE)
  media.addEventListener("change", onChange)
  return () => media.removeEventListener("change", onChange)
}

/** Whether the OS asks to reduce motion; false on the server, like `useReducedMotion` from motion */
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReduced,
    () => matchMedia(REDUCE).matches,
    () => false
  )
}

/**
 * Whether the element is on screen. `amount` is the share of it that has to be visible; with `once` it stays true
 * after the first time.
 */
export function useInView(ref: RefObject<Element | null>, { amount = 0, once = false } = {}) {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || (once && inView)) return
    const observer = new IntersectionObserver(
      ([entry]) => setInView(!!entry?.isIntersecting && entry.intersectionRatio >= amount),
      { threshold: amount }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref, amount, once, inView])
  return inView
}
