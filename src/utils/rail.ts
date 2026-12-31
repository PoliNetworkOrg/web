import { type RefObject, useCallback, useEffect, useRef, useState } from "react"
import { useReducedMotion } from "@/utils/motion"
import { settleIndex, springAt, thrownStiffness } from "@/utils/rail-physics"

/**
 * What the two carousels share (`CardDeck` for cards, `PhotoWall` for photos): a row the browser scrolls. Touch,
 * trackpads and their momentum are the browser's own, so the page still scrolls vertically and a tap is still a tap.
 * This adds what the browser lacks: dragging with a mouse, and one spring for every movement the site makes itself.
 */

/** A press that moves less than this, in px, is a click */
const DRAG_THRESHOLD = 5
/** The speed of a drag is the one of its last moments, in ms */
const TRAIL_MS = 80
/** Nearer than this to the target, in px, and slower than this, in px/s, the spring is at rest */
const REST = 0.4
const REST_SPEED = 12

export type RailFrame = {
  /** How many items have been scrolled past, with decimals: 1.5 is halfway from the second to the third */
  progress: number
  /** Items per second */
  velocity: number
  /** Width of an item plus the gap after it, in px */
  step: number
  /** Width of the visible part, in px */
  width: number
}

export type RailMeasure = {
  /** Width of an item plus the gap after it, in px */
  step: number
  /** Width of the visible part, in px */
  width: number
}

/**
 * Drives the scrollable `scroller`, whose direct list of equally wide items is `list`. `onFrame` draws a frame: it runs
 * outside React, once per animation frame and only while the row moves. `onMeasure` runs only when sizes change, so
 * callers never need `getComputedStyle` inside `onFrame`.
 */
export function useRail({
  scroller,
  list,
  glide,
  first = 0,
  onFrame,
  onMeasure,
}: {
  scroller: RefObject<HTMLElement | null>
  list: RefObject<HTMLElement | null>
  /** Seconds a released drag keeps going for: more for a row to run through, less for cards to read */
  glide: number
  /** The item the row opens on */
  first?: number
  onFrame: (frame: RailFrame) => void
  onMeasure?: (measure: RailMeasure) => void
}) {
  const reduceMotion = useReducedMotion()
  /** The item at the start of the row, and the last one that can be */
  const [index, setIndex] = useState(first)
  const [last, setLast] = useState<number | null>(null)
  const indexRef = useRef(first)
  const spring = useRef<(to: number, velocity?: number) => void>(() => {})
  const step = useRef(0)
  const opening = useRef(first)
  /** Where the spring is heading, in px; `null` at rest */
  const heading = useRef<number | null>(null)
  const draw = useRef(onFrame)
  const measured = useRef(onMeasure)
  useEffect(() => {
    draw.current = onFrame
  }, [onFrame])
  useEffect(() => {
    measured.current = onMeasure
  }, [onMeasure])

  useEffect(() => {
    const el = scroller.current
    const row = list.current
    if (!el || !row) return
    let frame = 0
    let settling = 0
    let maxScroll = 0
    let viewportWidth = 0
    let previous = { x: el.scrollLeft, time: 0 }

    const paint = (time: number) => {
      frame = 0
      if (!step.current) return
      const x = Math.min(maxScroll, Math.max(0, el.scrollLeft))
      const elapsed = time - previous.time
      // After a pause the last position says nothing about the speed
      const velocity = elapsed > 0 && elapsed < 100 ? ((x - previous.x) / elapsed) * 1000 : 0
      const moved = x !== previous.x
      previous = { x, time }
      draw.current({
        progress: x / step.current,
        velocity: velocity / step.current,
        step: step.current,
        width: viewportWidth,
      })
      const nextIndex = Math.round(x / step.current)
      if (nextIndex !== indexRef.current) {
        indexRef.current = nextIndex
        setIndex(nextIndex)
      }
      // One frame more after the last movement, so a pose that depends on the speed comes to rest
      if (moved) schedule()
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint)
    }

    const measure = () => {
      const item = row.firstElementChild
      // Hidden: another layout is showing
      if (!(item instanceof HTMLElement) || !item.offsetWidth) return
      const width = Number.parseFloat(getComputedStyle(item).width)
      step.current = width + (Number.parseFloat(getComputedStyle(row).columnGap) || 0)
      viewportWidth = el.clientWidth
      maxScroll = Math.max(0, el.scrollWidth - viewportWidth)
      measured.current?.({ step: step.current, width: viewportWidth })
      setLast(Math.max(0, Math.round(maxScroll / step.current)))
      if (opening.current) el.scrollLeft = opening.current * step.current
      opening.current = 0
      schedule()
    }

    const stop = () => {
      cancelAnimationFrame(settling)
      settling = 0
      heading.current = null
    }
    /** Hands the row back to the browser, whose snapping would have fought the spring frame by frame */
    const rest = () => {
      stop()
      el.style.scrollSnapType = ""
    }
    spring.current = (to, velocity = 0) => {
      stop()
      const target = Math.min(maxScroll, Math.max(0, to))
      if (reduceMotion) {
        el.scrollLeft = target
        return rest()
      }
      heading.current = target
      el.style.scrollSnapType = "none"
      const from = el.scrollLeft
      let start = 0
      const stiffness = velocity ? thrownStiffness(glide) : undefined
      const tick = (now: number) => {
        // The first frame already moves
        start ||= now - 16
        const { position, velocity: speed } = springAt(
          from,
          target,
          velocity,
          Math.max(0, now - start) / 1000,
          stiffness
        )
        if (Math.abs(position - target) < REST && Math.abs(speed) < REST_SPEED) {
          el.scrollLeft = target
          return rest()
        }
        el.scrollLeft = position
        settling = requestAnimationFrame(tick)
      }
      settling = requestAnimationFrame(tick)
    }

    let drag: { id: number; x: number; scroll: number; moved: boolean; trail: { x: number; time: number }[] } | null =
      null
    let swallowClick = false
    const down = (event: PointerEvent) => {
      swallowClick = false
      // A finger or a wheel takes over from the spring wherever it is
      if (event.pointerType !== "mouse") return rest()
      if (event.button !== 0) return
      stop()
      drag = { id: event.pointerId, x: event.clientX, scroll: el.scrollLeft, moved: false, trail: [] }
    }
    const move = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return
      const distance = event.clientX - drag.x
      if (!drag.moved) {
        if (Math.abs(distance) < DRAG_THRESHOLD) return
        drag.moved = true
        el.setPointerCapture(drag.id)
        el.dataset.dragging = ""
        el.style.scrollSnapType = "none"
      }
      el.scrollLeft = drag.scroll - distance
      drag.trail = [
        ...drag.trail.filter(({ time }) => event.timeStamp - time < TRAIL_MS),
        { x: event.clientX, time: event.timeStamp },
      ]
    }
    const up = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return
      const { moved, scroll } = drag
      // Held still before letting go, the drag has no speed left
      const trail = drag.trail.filter(({ time }) => event.timeStamp - time < TRAIL_MS)
      drag = null
      delete el.dataset.dragging
      if (!step.current) return rest()
      const settled = !moved && Math.abs(el.scrollLeft / step.current - Math.round(el.scrollLeft / step.current)) < 0.01
      if (settled) return rest()
      swallowClick = moved
      const first = trail[0]
      const elapsed = first ? event.timeStamp - first.time : 0
      const velocity = first && elapsed > 0 && trail.length > 1 ? (-(event.clientX - first.x) / elapsed) * 1000 : 0
      const target = settleIndex({
        position: el.scrollLeft,
        start: scroll,
        velocity,
        step: step.current,
        glide,
        last: Math.ceil(maxScroll / step.current - 0.01),
      })
      spring.current(target * step.current, velocity)
    }
    const click = (event: MouseEvent) => {
      // The click that ends a drag must not open the card under the pointer
      if (!swallowClick) return
      swallowClick = false
      event.preventDefault()
      event.stopPropagation()
    }
    // Links and images have a drag of their own, which would replace this one
    const dragStart = (event: DragEvent) => event.preventDefault()

    const observer = new ResizeObserver(measure)
    observer.observe(el)
    // The row changes width on its own when its items change, and the end of the scroll with it
    observer.observe(row)
    el.addEventListener("scroll", schedule, { passive: true })
    el.addEventListener("wheel", rest, { passive: true })
    el.addEventListener("pointerdown", down)
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerup", up)
    el.addEventListener("pointercancel", up)
    el.addEventListener("click", click, true)
    el.addEventListener("dragstart", dragStart)
    return () => {
      rest()
      cancelAnimationFrame(frame)
      observer.disconnect()
      el.removeEventListener("scroll", schedule)
      el.removeEventListener("wheel", rest)
      el.removeEventListener("pointerdown", down)
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerup", up)
      el.removeEventListener("pointercancel", up)
      el.removeEventListener("click", click, true)
      el.removeEventListener("dragstart", dragStart)
    }
  }, [scroller, list, glide, reduceMotion])

  const goTo = useCallback((to: number) => spring.current(to * step.current), [])
  /** From where the row is heading rather than from where it is, so pressing three times quickly moves three items */
  const goBy = useCallback(
    (items: number) => {
      const el = scroller.current
      if (!el || !step.current) return
      spring.current((Math.round((heading.current ?? el.scrollLeft) / step.current) + items) * step.current)
    },
    [scroller]
  )
  return { index, last, goTo, goBy }
}
