import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react"
import { RailControls } from "@/components/rail-controls"
import { cn } from "@/lib/utils"
import { useInView } from "@/utils/motion"
import { type RailFrame, useRail } from "@/utils/rail"

/** Photos ready past the ones on screen, on each side */
const READY = 2
/** The speed, in photos per second, at which the wall has backed off as far as it goes */
const FULL_SPEED = 9
/** Per-frame smoothing factor for `--wall-back`, replacing the CSS transition that restarted on every scroll frame */
const BACK_SMOOTHING = 0.22
const BACK_EPSILON = 0.004

export type PhotoWallHandle = {
  /** Brings a photo to the middle, or as near to it as the row allows */
  show: (photo: number) => void
  /** The element of a photo, as `render` made it */
  element: (photo: number) => HTMLElement | null
}

/**
 * The site's carousel for photos: a curved wall one walks along. The photo in the middle is flat, the ones at its sides
 * turn and come closer, and the edges of the screen cut them. Thrown, it runs past several photos and slows down like
 * something heavy, backing off a little while it is fast. It never moves by itself.
 *
 * The browser scrolls the row and draws the curve (`view-timeline`, in `styles/carousels.css`), so the photos follow
 * the finger whatever the scripts are doing. Where it can't, and with reduced motion, it is a flat row that snaps.
 *
 * It fills its container from edge to edge. How many photos are in view is up to `--wall-side`: see the stylesheet.
 */
export function PhotoWall<T>({
  ref,
  items,
  getKey,
  render,
  className,
}: {
  ref?: Ref<PhotoWallHandle>
  items: readonly T[]
  getKey: (item: T) => string | number
  /**
   * `near`: about to be seen, its image should load. `current`: the one in the middle, the only one in the Tab order
   * when there are many: the arrows move to the others.
   */
  render: (item: T, state: { index: number; near: boolean; current: boolean }) => ReactNode
  className?: string
}) {
  const root = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const fill = useRef<HTMLSpanElement>(null)
  const wallBack = useRef(0)
  const lastBack = useRef("0")
  const decayFrame = useRef(0)
  // Start warming up visible photos 600px before the wall enters the screen so they are ready on arrival
  const seen = useInView(root, { once: true, rootMargin: "600px 0px" })

  useEffect(() => () => cancelAnimationFrame(decayFrame.current), [])

  const writeBack = useCallback((value: number) => {
    const formatted = value < BACK_EPSILON ? "0" : value.toFixed(3)
    if (formatted !== lastBack.current) {
      lastBack.current = formatted
      list.current?.style.setProperty("--wall-back", formatted)
    }
  }, [])

  const count = items.length
  const onFrame = useCallback(
    ({ progress, velocity, step, width }: RailFrame) => {
      cancelAnimationFrame(decayFrame.current)
      decayFrame.current = 0
      const target = Math.min(1, Math.abs(velocity) / FULL_SPEED)
      const next =
        Math.abs(target - wallBack.current) < BACK_EPSILON
          ? target
          : wallBack.current + (target - wallBack.current) * BACK_SMOOTHING
      wallBack.current = next
      writeBack(next)
      // When scrolling stops while backed off, decay smoothly back to 0 without fighting a CSS transition
      if (target === 0 && next >= BACK_EPSILON) {
        const settle = () => {
          wallBack.current *= 1 - BACK_SMOOTHING
          if (wallBack.current < BACK_EPSILON) {
            wallBack.current = 0
            writeBack(0)
            decayFrame.current = 0
            return
          }
          writeBack(wallBack.current)
          decayFrame.current = requestAnimationFrame(settle)
        }
        decayFrame.current = requestAnimationFrame(settle)
      }
      if (!fill.current) return
      const done = Math.min(1, (progress + Math.max(1, Math.floor(width / step))) / count)
      fill.current.style.transform = `translateX(${(done - 1) * 100}%)`
    },
    [count, writeBack]
  )

  const { index, last, goTo, goBy } = useRail({ scroller, list, glide: 0.45, onFrame })
  // The row stops when the last photo is at the far side, not when it is in the middle
  const shown = last === null ? 1 : count - last
  const side = (shown - 1) / 2
  const middle = index + side

  const element = (photo: number) => {
    const content = list.current?.children[photo]?.firstElementChild?.firstElementChild
    return content instanceof HTMLElement ? content : null
  }
  useImperativeHandle(ref, () => ({ show: (photo) => goTo(photo - side), element }))

  /** The arrows walk along the wall, taking the focus with them when it is on a photo */
  const walk = (event: KeyboardEvent) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
    event.preventDefault()
    const by = event.key === "ArrowRight" ? 1 : -1
    const from = Array.from(list.current?.children ?? []).findIndex((item) => item.contains(document.activeElement))
    if (from < 0) return goBy(by)
    const to = Math.min(count - 1, Math.max(0, from + by))
    const item = list.current?.children[to]
    item?.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true })
    goTo(to - side)
  }

  return (
    <div ref={root} className={cn("photo-wall", className)}>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: the arrows are a shortcut, the buttons do the same */}
      <div ref={scroller} className="photo-wall-scroller" onKeyDown={walk}>
        <ul ref={list} className="photo-wall-list">
          {items.map((item, photo) => (
            <li key={getKey(item)}>
              <div className="photo-wall-photo">
                {render(item, {
                  index: photo,
                  near: seen && Math.abs(photo - middle) <= side + READY,
                  current: photo === Math.round(middle),
                })}
              </div>
            </li>
          ))}
        </ul>
        {/* Where the row stops: the photos themselves are moved by the curve */}
        {items.slice(0, last === null ? undefined : last + 1).map((item, stop) => (
          <span
            key={getKey(item)}
            aria-hidden
            className="photo-wall-stop"
            style={{ "--wall-index": stop } as CSSProperties}
          />
        ))}
      </div>
      <RailControls
        of="photos"
        fill={fill}
        start={1 / count}
        index={index}
        last={last}
        onMove={(direction) => goBy(direction * shown)}
        className="photo-wall-controls"
      />
    </div>
  )
}
