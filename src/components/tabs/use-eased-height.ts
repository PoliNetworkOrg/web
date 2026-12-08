import { useEffect, useRef } from "react"
import { useReducedMotion } from "@/utils/motion"

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)"

/**
 * For tabs whose panels differ a lot in height: on a switch the panels' box eases from the old height to the new one
 * instead of jumping, and everything below it on the page follows smoothly. `box` goes on the element that eases its
 * height, `content` on the panels inside it, `onValueChange` on the `Tabs`.
 */
export function useEasedHeight() {
  const reduceMotion = useReducedMotion()
  /** The box that eases its height; `content` inside it is the panels at their own height */
  const box = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  /** From a switch until the box has reached the new panel's height */
  const switching = useRef(false)
  const running = useRef<Animation | null>(null)
  const fallback = useRef<number | undefined>(undefined)
  // Back to the content's own height, so a resized window or a reflow never leaves it stuck
  const release = useRef(() => {
    switching.current = false
    running.current = null
    box.current?.style.removeProperty("height")
    box.current?.style.removeProperty("overflow")
  }).current

  // Radix swaps the panels a render after the tab changes, so the new height is known when the content resizes
  useEffect(() => {
    const el = box.current
    const inner = content.current
    if (!el || !inner) return
    const observer = new ResizeObserver(() => {
      if (!switching.current) return
      // From wherever the box is, mid-animation too: a quick second switch carries on from there
      const start = el.offsetHeight
      const end = inner.offsetHeight
      running.current?.cancel()
      // `fill` holds the end height until `release` hands the box back to its content
      const animation = el.animate([{ height: `${start}px` }, { height: `${end}px` }], {
        duration: 380,
        easing: EASE,
        fill: "forwards",
      })
      running.current = animation
      animation.finished.then(
        () => {
          // A later switch owns the box now
          if (running.current !== animation) return
          animation.cancel()
          release()
        },
        () => undefined
      )
    })
    observer.observe(inner)
    return () => {
      observer.disconnect()
      running.current?.cancel()
      window.clearTimeout(fallback.current)
    }
  }, [release])

  const onValueChange = () => {
    const el = box.current
    if (!el || reduceMotion) return
    // Held at the height it has now until the new panel is in place: read before stopping a running animation
    const height = el.offsetHeight
    running.current?.cancel()
    running.current = null
    el.style.height = `${height}px`
    el.style.overflow = "hidden"
    switching.current = true
    // Two panels of the same height never resize the content: let the box go anyway
    window.clearTimeout(fallback.current)
    fallback.current = window.setTimeout(() => {
      if (switching.current && !running.current) release()
    }, 500)
  }

  return { box, content, onValueChange }
}
