import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { fillOnceAt } from "@/utils/fill-loop"
import { useInView, useReducedMotion } from "@/utils/motion"

/** Which way the line fills: down, across, or down on phones and across from lg or sm (timelines that turn there) */
type Direction = "down" | "across" | "down-then-across" | "down-then-across-sm"

const SCALE: Record<Direction, string> = {
  down: "origin-top scale-x-100 scale-y-(--fill)",
  across: "origin-left scale-x-(--fill) scale-y-100",
  "down-then-across": "origin-top scale-x-100 scale-y-(--fill) lg:origin-left lg:scale-x-(--fill) lg:scale-y-100",
  "down-then-across-sm": "origin-top scale-x-100 scale-y-(--fill) sm:origin-left sm:scale-x-(--fill) sm:scale-y-100",
}

const starts = new WeakMap<HTMLElement, number>()

/**
 * A light blue track that fills once. Line `step` fills when the one before it is full and then stays full.
 * Each list's clock starts when it first enters the viewport, so its first frame is empty.
 * It only runs while the line is on screen. With reduced motion the line is full.
 * `className` places and sizes the track.
 */
export function FillLine({
  direction,
  step = 0,
  className,
  fillClassName,
}: {
  direction: Direction
  step?: number
  steps?: number
  className?: string
  /** The fill's colour, when it isn't the plain blue (a gradient, for example) */
  fillClassName?: string
}) {
  const reduceMotion = useReducedMotion()
  // The track is watched, not the fill: the fill can have no width or height, which the browser can't tell in view
  const track = useRef<HTMLSpanElement>(null)
  const fill = useRef<HTMLSpanElement>(null)
  const inView = useInView(track)
  const started = useRef<number | null>(null)

  useEffect(() => {
    if (!inView || reduceMotion || !fill.current) return
    const now = performance.now() / 1000
    if (started.current === null) {
      const list = track.current?.closest("ol")
      started.current = (list && starts.get(list)) ?? now
      if (list) starts.set(list, started.current)
    }
    const start = started.current
    const element = fill.current
    let frame = 0
    const update = () => {
      const progress = fillOnceAt(performance.now() / 1000 - start, step)
      element.style.setProperty("--fill", String(progress))
      if (progress < 1) frame = requestAnimationFrame(update)
    }
    update()
    return () => cancelAnimationFrame(frame)
  }, [inView, reduceMotion, step])

  return (
    <span ref={track} aria-hidden className={cn("overflow-hidden rounded-full bg-blue-primary/25", className)}>
      <span
        ref={fill}
        className={cn("block size-full rounded-full bg-blue-primary", SCALE[direction], fillClassName)}
        style={{ "--fill": reduceMotion ? 1 : 0 } as React.CSSProperties}
      />
    </span>
  )
}

/**
 * Reading progress: each segment follows the scroll, reversing when the reader goes back up. It is full when its end
 * reaches the 70% line of the viewport, empty while its start is still below it. Only a segment on screen listens to
 * the scroll, and it writes its fill at most once a frame.
 */
export function ScrollFillLine({ className }: { className?: string }) {
  const track = useRef<HTMLSpanElement>(null)
  const fill = useRef<HTMLSpanElement>(null)
  const reduceMotion = useReducedMotion()
  const inView = useInView(track)

  useEffect(() => {
    const el = track.current
    const bar = fill.current
    if (!el || !bar || reduceMotion) return
    let frame = 0
    const update = () => {
      frame = 0
      const { top, height } = el.getBoundingClientRect()
      const line = window.innerHeight * REVEAL_LINE
      const progress = height > 0 ? Math.min(1, Math.max(0, (line - top) / height)) : 0
      bar.style.transform = `scaleY(${progress})`
    }
    update()
    if (!inView) return
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    // The page can grow under a still reader (an accordion opening above)
    const observer = new ResizeObserver(schedule)
    observer.observe(document.body)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      observer.disconnect()
    }
  }, [inView, reduceMotion])

  return (
    <span ref={track} aria-hidden className={cn("overflow-hidden rounded-full bg-blue-primary/25", className)}>
      <span
        ref={fill}
        className="block size-full origin-top rounded-full bg-blue-primary"
        style={{ transform: reduceMotion ? "none" : "scaleY(0)" }}
      />
    </span>
  )
}

/** When the last line of each list will be full: the next one waits for it, so the lines fill one after the other */
const queues = new WeakMap<Element, Promise<void>>()

/** Where a segment has to be to start filling: its middle above this fraction of the viewport height */
const REVEAL_LINE = 0.7

/**
 * Reading progress that plays by itself: a segment fills once its middle is above the 70% line of the screen, like
 * `ScrollFillLine`, but on its own clock instead of following the scroll, and it stays full when the reader goes back
 * up. Segments of the same list that reach that point together fill one after the other. In a closed accordion the
 * segment is clipped, so it fills when the accordion is opened and the segment is on screen. With reduced motion the
 * line is full.
 */
export function RevealFillLine({ className }: { className?: string }) {
  const track = useRef<HTMLSpanElement>(null)
  const fill = useRef<HTMLSpanElement>(null)
  const reduceMotion = useReducedMotion()
  const [reached, setReached] = useState(false)

  // Watches the segment while any part of it is visible above the line (clipped parts don't count), and latches once
  // its middle is. The margin is in px: a percentage there isn't reliably a share of the viewport's height, and the
  // line has to follow the viewport when it is resized.
  useEffect(() => {
    const el = track.current
    if (reached || reduceMotion || !el) return
    let observer: IntersectionObserver | undefined
    const state = { visible: false }
    const check = () => {
      const { top, height } = el.getBoundingClientRect()
      if (state.visible && top + height / 2 <= window.innerHeight * REVEAL_LINE) setReached(true)
    }
    const observe = () => {
      observer?.disconnect()
      observer = new IntersectionObserver(
        (entries) => {
          // The latest entry is the current state
          state.visible = entries.at(-1)?.isIntersecting ?? false
          if (state.visible) check()
        },
        { rootMargin: `0px 0px ${-Math.round(window.innerHeight * (1 - REVEAL_LINE))}px 0px` }
      )
      observer.observe(el)
    }
    const onResize = () => {
      observe()
      check()
    }
    observe()
    window.addEventListener("scroll", check, { passive: true })
    window.addEventListener("resize", onResize)
    return () => {
      observer?.disconnect()
      window.removeEventListener("scroll", check)
      window.removeEventListener("resize", onResize)
    }
  }, [reached, reduceMotion])

  useEffect(() => {
    const el = fill.current
    if (!reached || reduceMotion || !el) return
    const list = track.current?.closest("ol") ?? el
    const run: { cancelled: boolean; stop?: () => void } = { cancelled: false }
    const done = (queues.get(list) ?? Promise.resolve()).then(() => {
      if (run.cancelled) return
      // On the compositor; `fill` keeps it full once done
      const animation = el.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], {
        duration: 600,
        easing: "cubic-bezier(0.25, 0.1, 0.25, 1)",
        fill: "forwards",
      })
      run.stop = () => animation.cancel()
      return animation.finished.then(
        () => undefined,
        () => undefined
      )
    })
    queues.set(list, done)
    return () => {
      run.cancelled = true
      run.stop?.()
    }
  }, [reached, reduceMotion])

  return (
    <span ref={track} aria-hidden className={cn("overflow-hidden rounded-full bg-blue-primary/25", className)}>
      <span
        ref={fill}
        className="block size-full origin-top rounded-full bg-blue-primary"
        style={{ transform: reduceMotion ? "none" : "scaleY(0)" }}
      />
    </span>
  )
}
