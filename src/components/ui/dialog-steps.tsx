import { type ReactNode, useLayoutEffect, useRef } from "react"
import { EASE_MOVE, MOVE_MS, useReducedMotion } from "@/utils/motion"

/** How far a step comes from, in px: within the dialog's padding, so nothing overflows it */
const TRAVEL = 24

/**
 * A dialog that asks one thing at a time. `step` is how far along the thing shown is: a later one comes in from the
 * right and an earlier one from the left, while the dialog eases to the new height instead of jumping. The step is in
 * place and can be pressed from the start.
 */
export function DialogSteps({ step, children }: { step: number; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const last = useRef({ step, height: 0 })
  const resizing = useRef<Animation | null>(null)
  const reduceMotion = useReducedMotion()

  // The height the next step starts from: a step can grow by itself (a list that loads, an error)
  useLayoutEffect(() => {
    const inner = content.current
    if (!inner) return
    const observer = new ResizeObserver(() => {
      last.current.height = inner.offsetHeight
    })
    observer.observe(inner)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const outer = box.current
    const inner = content.current
    const { step: previous, height } = last.current
    last.current.step = step
    if (!outer || !inner || step === previous || !height || reduceMotion) return
    // Pressed again while it was still easing: from wherever it is now
    const from = resizing.current?.playState === "running" ? outer.offsetHeight : height
    resizing.current?.cancel()
    const timing = { duration: MOVE_MS, easing: EASE_MOVE }
    resizing.current = outer.animate(
      [
        { height: `${from}px`, overflowY: "clip" },
        { height: `${inner.offsetHeight}px`, overflowY: "clip" },
      ],
      timing
    )
    inner.animate(
      [{ opacity: 0.3, transform: `translateX(${step > previous ? TRAVEL : -TRAVEL}px)` }, { transform: "none" }],
      timing
    )
  }, [step, reduceMotion])

  return (
    <div ref={box}>
      <div ref={content} className="flex flex-col gap-5">
        {children}
      </div>
    </div>
  )
}
