import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"
import { useInView, useReducedMotion } from "@/utils/motion"

type Direction = "down" | "across" | "down-then-across" | "down-then-across-sm"
const SCALE: Record<Direction, string> = {
  down: "origin-top scale-x-100 scale-y-(--fill)",
  across: "origin-left scale-x-(--fill) scale-y-100",
  "down-then-across": "origin-top scale-x-100 scale-y-(--fill) lg:origin-left lg:scale-x-(--fill) lg:scale-y-100",
  "down-then-across-sm": "origin-top scale-x-100 scale-y-(--fill) sm:origin-left sm:scale-x-(--fill) sm:scale-y-100",
}

/** Lines that become visible together fill in reading order, within their own list. */
const queues = new WeakMap<Element, Promise<void>>()

/**
 * The common timeline behavior: reveal once when visible, then stay full. Each visible segment waits for the
 * previous visible segment of its list, without an offscreen clock that makes later lines jump straight to full.
 */
export function FillLine({
  direction,
  className,
  fillClassName,
}: {
  direction: Direction
  step?: number
  steps?: number
  className?: string
  fillClassName?: string
}) {
  const track = useRef<HTMLSpanElement>(null)
  const fill = useRef<HTMLSpanElement>(null)
  const progress = useRef(0)
  const inView = useInView(track, { once: true })
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const el = fill.current
    if (!el) return
    if (reduceMotion || progress.current === 1) {
      progress.current = 1
      el.style.setProperty("--fill", "1")
      return
    }
    if (!inView) return
    const list = track.current?.closest("ol") ?? el
    const run: { cancelled: boolean } = { cancelled: false }
    let frame = 0
    let finish: (() => void) | undefined
    const done = (queues.get(list) ?? Promise.resolve()).then(() => {
      if (run.cancelled) return
      return new Promise<void>((resolve) => {
        finish = resolve
        const start = performance.now()
        const from = progress.current
        const update = (now: number) => {
          const elapsed = Math.min(1, (now - start) / 600)
          progress.current = from + (1 - from) * (1 - (1 - elapsed) ** 3)
          el.style.setProperty("--fill", String(progress.current))
          if (elapsed < 1) frame = requestAnimationFrame(update)
          else resolve()
        }
        frame = requestAnimationFrame(update)
      })
    })
    queues.set(list, done)
    return () => {
      run.cancelled = true
      cancelAnimationFrame(frame)
      finish?.()
    }
  }, [inView, reduceMotion])

  return (
    <span
      ref={track}
      aria-hidden
      data-fill-line
      className={cn("overflow-hidden rounded-full bg-blue-primary/25", className)}
    >
      <span
        ref={fill}
        className={cn("block size-full rounded-full bg-blue-primary", SCALE[direction], fillClassName)}
        style={{ "--fill": reduceMotion ? 1 : 0 } as React.CSSProperties}
      />
    </span>
  )
}

/** The people lists use the same reveal policy as all the other timelines. */
export function RevealFillLine({ className }: { className?: string }) {
  return <FillLine direction="down" className={className} />
}
