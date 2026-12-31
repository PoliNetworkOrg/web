import { useEffect, useRef, useState } from "react"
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

/** The width from which a line of each direction runs across instead of down (`null`: it never does) */
const ACROSS_FROM: Record<Direction, string | null> = {
  down: null,
  across: "(min-width: 0px)",
  "down-then-across": "(min-width: 64rem)",
  "down-then-across-sm": "(min-width: 40rem)",
}
/** A line running down is full where it has scrolled past this fraction of the viewport's height */
const READING_LINE = 0.6

type ScrollEntry = {
  line: HTMLElement
  fill: HTMLElement
  joins: "next" | "previous"
  progress: { current: number }
  lastWritten: number
  lastLeaves: boolean | null
  lastReached: boolean | null
}

/**
 * Shared scroll coordinator for all vertical FillLines on the page. Reading every `getBoundingClientRect()` in one
 * pass before any DOM writes eliminates N-way layout thrashing on pages with dozens of timeline segments.
 */
const scrollEntries = new Set<ScrollEntry>()
let scrollFrame = 0
let mounting = false

function applyScrollEntry(entry: ScrollEntry, next: number) {
  entry.progress.current = next
  if (next !== entry.lastWritten) {
    entry.lastWritten = next
    entry.fill.style.setProperty("--fill", String(next))
  }
  const leaves = next > 0
  const reached = next === 1
  if (leaves !== entry.lastLeaves || reached !== entry.lastReached) {
    entry.lastLeaves = leaves
    entry.lastReached = reached
    markItems(entry.line, entry.joins, next)
  }
}

function flushScrollLines() {
  cancelAnimationFrame(scrollFrame)
  scrollFrame = 0
  if (!scrollEntries.size) return
  const readingLine = window.innerHeight * READING_LINE
  const readings: { entry: ScrollEntry; progress: number }[] = []
  for (const entry of scrollEntries) {
    const box = entry.line.getBoundingClientRect()
    // A hidden track (another layout's line) has no height: it is left alone. The line shown in its place marks the same
    // items, so this one has to mark them again when it comes back
    if (!box.height) {
      entry.lastLeaves = null
      entry.lastReached = null
      continue
    }
    readings.push({ entry, progress: Math.min(1, Math.max(0, (readingLine - box.top) / box.height)) })
  }
  for (const { entry, progress } of readings) applyScrollEntry(entry, progress)
}

function scheduleScrollLines() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(flushScrollLines)
}

function registerScrollEntry(entry: ScrollEntry) {
  const first = scrollEntries.size === 0
  scrollEntries.add(entry)
  if (first) {
    window.addEventListener("scroll", scheduleScrollLines, { passive: true })
    window.addEventListener("resize", scheduleScrollLines)
  }
  // The lines of a page mount together: measured in one pass once they are all here, still before the next paint
  if (!mounting) {
    mounting = true
    queueMicrotask(() => {
      mounting = false
      flushScrollLines()
    })
  }
  return () => {
    scrollEntries.delete(entry)
    if (scrollEntries.size === 0) {
      cancelAnimationFrame(scrollFrame)
      scrollFrame = 0
      window.removeEventListener("scroll", scheduleScrollLines)
      window.removeEventListener("resize", scheduleScrollLines)
    }
  }
}

/** Whether the line runs down the page now: then it follows the scroll. `null` until measured, after the first render */
function useRunsDown(direction: Direction) {
  const [down, setDown] = useState<boolean | null>(null)
  useEffect(() => {
    const query = ACROSS_FROM[direction]
    if (!query) return setDown(true)
    const media = matchMedia(query)
    const sync = () => setDown(!media.matches)
    sync()
    media.addEventListener("change", sync)
    return () => media.removeEventListener("change", sync)
  }, [direction])
  return down
}

/**
 * Marks the two items of the list that the line joins, for their tiles to light up (`TimelineTile`): the one it leaves
 * as soon as it starts, the one it reaches when it's full.
 */
function markItems(track: HTMLElement | null, joins: "next" | "previous", progress: number) {
  const item = track?.closest("li")
  const [leaves, reaches] = joins === "next" ? [item, item?.nextElementSibling] : [item?.previousElementSibling, item]
  leaves?.toggleAttribute("data-line-leaves", progress > 0)
  reaches?.toggleAttribute("data-line-reached", progress === 1)
}

/**
 * The common timeline behavior. A line running down the page follows the scroll: it fills as the reading line moves
 * through it, and empties again on the way back up. A line running across can't follow a vertical scroll: it reveals
 * once when visible, then stays full; each visible segment waits for the previous visible segment of its list, and
 * offscreen segments pause and keep their progress until they return. With reduced motion every line is full.
 *
 * In a list the line belongs to the item it leaves, or with `joins="previous"` to the one it reaches.
 */
export function FillLine({
  direction,
  joins = "next",
  className,
  fillClassName,
}: {
  direction: Direction
  joins?: "next" | "previous"
  step?: number
  steps?: number
  className?: string
  fillClassName?: string
}) {
  const track = useRef<HTMLSpanElement>(null)
  const fill = useRef<HTMLSpanElement>(null)
  const progress = useRef(0)
  const reduceMotion = useReducedMotion()
  const runsDown = useRunsDown(direction)
  // Only attach an IntersectionObserver when the line actually runs across
  const inView = useInView(track, { enabled: runsDown === false && !reduceMotion })

  // Down: register in the shared batched scroll coordinator (one scroll listener + one read phase for the whole page)
  useEffect(() => {
    const el = fill.current
    const line = track.current
    if (!runsDown || reduceMotion || !el || !line) return
    return registerScrollEntry({
      line,
      fill: el,
      joins,
      progress,
      lastWritten: Number.NaN,
      lastLeaves: null,
      lastReached: null,
    })
  }, [runsDown, reduceMotion, joins])

  // Across: reveal once in reading order (see above)
  useEffect(() => {
    const el = fill.current
    if (!el) return
    const fillUp = () => {
      el.style.setProperty("--fill", "1")
      markItems(track.current, joins, 1)
    }
    if (runsDown !== false) {
      if (reduceMotion) fillUp()
      return
    }
    if (reduceMotion) {
      progress.current = 1
      fillUp()
      return
    }
    if (progress.current === 1) {
      el.style.setProperty("--fill", "1")
      // Out of view it may be hidden, with another layout's line marking the same items: it marks them when it's back
      if (inView) markItems(track.current, joins, 1)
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
          markItems(track.current, joins, progress.current)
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
  }, [inView, reduceMotion, runsDown, joins])

  return (
    <span
      ref={track}
      aria-hidden
      data-fill-line
      className={cn("overflow-hidden rounded-full bg-blue-primary/25 [contain:style_paint]", className)}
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
