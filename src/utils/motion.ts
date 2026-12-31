import { type RefObject, useEffect, useState, useSyncExternalStore } from "react"

/**
 * Small stand-ins for the `motion` hooks, for components that only need to know whether to move: importing them
 * doesn't pull the animation library into the page.
 */

/** The motion tokens of `styles/animations.css`, for what a script animates */
export const MOVE_MS = 320
export const SCENE_MS = 440
export const EASE_MOVE = "cubic-bezier(0.22, 1, 0.36, 1)"
export const EASE_SPRING =
  "linear(0, 0.13 6%, 0.45 15%, 0.8 26%, 0.98 36%, 1.04 44%, 1.05 50%, 1.03 60%, 1.005 75%, 0.998 85%, 1)"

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
 * after the first time. `rootMargin` expands or shrinks the trigger area (e.g. `"600px 0px"` to warm up media ahead
 * of scroll).
 */
export function useInView(
  ref: RefObject<Element | null>,
  {
    amount = 0,
    once = false,
    rootMargin,
    enabled = true,
  }: { amount?: number; once?: boolean; rootMargin?: string; enabled?: boolean } = {}
) {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!enabled || !el || (once && inView)) return
    const observer = new IntersectionObserver(
      ([entry]) => setInView(!!entry?.isIntersecting && entry.intersectionRatio >= amount),
      { threshold: amount, rootMargin }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref, amount, once, rootMargin, enabled, inView])
  return inView
}
