import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { RailControls } from "@/components/rail-controls"
import { cn } from "@/lib/utils"
import { deckCut, deckPose } from "@/utils/deck-pose"
import { useReducedMotion } from "@/utils/motion"
import { type RailFrame, type RailMeasure, useRail } from "@/utils/rail"

/**
 * The site's carousel for things to read: projects, guides, contacts, figures. The card in front is whole and legible;
 * the next ones wait under it, and only their edges show. Dragged away, the glass card uncovers the one below, which
 * grows into place as its text comes into focus. It never moves by itself.
 *
 * The browser scrolls the row and `position: sticky` keeps the waiting cards in place, so the drag follows the finger
 * even while scripts are busy; `deckPose` adds the depth. The server renders a plain row of cards that snaps, which is
 * also what stays without JavaScript or with reduced motion.
 *
 * It bleeds over the gutter of its `CONTAINER`. Where a grid compares the items better, hide it (`md:hidden`) and show
 * the grid. To show more cards side by side set `--deck-show` in `className`: `md:[--deck-show:2]`.
 */
export function CardDeck<T>({
  items,
  getKey,
  render,
  label,
  className,
  controlsClassName,
}: {
  items: readonly T[]
  getKey: (item: T) => string | number
  render: (item: T) => ReactNode
  /** What the cards are, for screen readers, when no heading right before the deck says it */
  label?: string
  className?: string
  /** Hides the line and the buttons where every card already fits */
  controlsClassName?: string
}) {
  // A single card has nothing to uncover: show it at full width
  const [only] = items
  if (items.length === 1 && only !== undefined) return <div className={cn("min-w-0", className)}>{render(only)}</div>
  return (
    <Deck
      items={items}
      getKey={getKey}
      render={render}
      label={label}
      className={className}
      controlsClassName={controlsClassName}
    />
  )
}

/** The gutters of `CONTAINER`, which the row runs over */
const BLEED =
  "[--deck-gutter-left:max(1.5rem,env(safe-area-inset-left))] [--deck-gutter-right:max(1.5rem,env(safe-area-inset-right))] sm:[--deck-gutter-left:max(2.5rem,env(safe-area-inset-left))] sm:[--deck-gutter-right:max(2.5rem,env(safe-area-inset-right))] lg:[--deck-gutter-left:max(4rem,env(safe-area-inset-left))] lg:[--deck-gutter-right:max(4rem,env(safe-area-inset-right))]"

type CachedPose = { transform: string; cut: string; card: number; text: number }

const quantize = (value: number) => Math.round(value * 1000) / 1000

/** Direct non-hover content children inside a card wrapper, faded out while a card waits under the front one */
function contentNodes(cardEl: HTMLElement): (HTMLElement | SVGElement)[] {
  const surface = cardEl.firstElementChild
  if (!surface) return []
  const nodes: (HTMLElement | SVGElement)[] = []
  for (let i = 0; i < surface.children.length; i++) {
    const child = surface.children[i]
    // An icon can be a direct child too
    if (!(child instanceof HTMLElement || child instanceof SVGElement)) continue
    if (!child.classList.contains("card-hover-background")) nodes.push(child)
  }
  return nodes
}

function Deck<T>({ items, getKey, render, label, className, controlsClassName }: Parameters<typeof CardDeck<T>>[0]) {
  const scroller = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const fill = useRef<HTMLSpanElement>(null)
  const reduceMotion = useReducedMotion()
  /** Geometry read once on resize (never per frame): how many cards lie in front, the room for waiting edges, a card's box */
  const layout = useRef({ shown: 1, peek: 0, width: 0, height: 0, radius: 0 })
  /** Last written pose per card, so unchanged or offscreen cards skip DOM mutations entirely */
  const poses = useRef<CachedPose[]>([])
  const lastFrame = useRef<RailFrame | null>(null)
  const indexRef = useRef(0)
  // The cards pile up once the script that moves them is here
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])

  const count = items.length

  // Clear inline transforms if reduced motion is enabled while the page is open
  useEffect(() => {
    const row = list.current
    poses.current = []
    if (!reduceMotion || !row) return
    for (let i = 0; i < row.children.length; i++) {
      const cardEl = row.children[i]?.firstElementChild
      if (!(cardEl instanceof HTMLElement)) continue
      cardEl.style.transform = ""
      cardEl.style.opacity = ""
      cardEl.style.clipPath = ""
      for (const node of contentNodes(cardEl)) node.style.opacity = ""
    }
  }, [reduceMotion])

  const onMeasure = useCallback(({ step, width }: RailMeasure) => {
    const row = list.current
    const card = row?.firstElementChild
    if (!row || !(card instanceof HTMLElement) || !step) return
    const style = getComputedStyle(row)
    const start = Number.parseFloat(style.paddingLeft)
    const end = Number.parseFloat(style.paddingRight)
    const cardWidth = Number.parseFloat(getComputedStyle(card).width)
    const gap = step - cardWidth
    const shown = Math.max(1, Math.round((width - start - end + gap) / step))
    // The row ends with the right gutter and the room for the edges of the pile
    const deck = scroller.current?.parentElement
    const endGutter = deck ? -Number.parseFloat(getComputedStyle(deck).marginRight) : start
    const surface = card.firstElementChild?.firstElementChild
    const radius = surface ? Number.parseFloat(getComputedStyle(surface).borderTopRightRadius) || 0 : 0
    layout.current = { shown, peek: end - endGutter, width: cardWidth, height: card.offsetHeight, radius }
    poses.current = []
  }, [])

  const onFrame = useCallback(
    (frame: RailFrame) => {
      lastFrame.current = frame
      const { progress, step } = frame
      const row = list.current
      if (!row) return
      const { shown, peek } = layout.current
      if (!reduceMotion) {
        const children = row.children
        for (let index = 0; index < children.length; index++) {
          const cardEl = children[index]?.firstElementChild
          if (!(cardEl instanceof HTMLElement)) continue
          const raw = deckPose(index - progress, { shown, step, peek })
          const cut = deckCut(index - progress, { ...layout.current, step })
          const card = quantize(raw.card)
          const text = quantize(raw.text)
          const prev = poses.current[index]
          if (!prev || prev.transform !== raw.transform) {
            cardEl.style.transform = raw.transform === "none" ? "" : raw.transform
          }
          if (!prev || prev.cut !== cut) cardEl.style.clipPath = cut === "none" ? "" : cut
          if (!prev || prev.card !== card) {
            // Never `visibility: hidden`: the buried cards must stay in the tab order and be read by screen readers
            cardEl.style.opacity = card === 1 ? "" : String(card)
          }
          if (!prev || prev.text !== text) {
            const value = text === 1 ? "" : String(text)
            for (const node of contentNodes(cardEl)) node.style.opacity = value
          }
          poses.current[index] = { transform: raw.transform, cut, card, text }
        }
      }
      if (fill.current) {
        const done = Math.min(1, (progress + shown) / count)
        fill.current.style.transform = `translateX(${(done - 1) * 100}%)`
      }
    },
    [count, reduceMotion]
  )
  // The poses are kept by position: other items in the same places have to be posed again
  useLayoutEffect(() => {
    poses.current = []
    if (lastFrame.current) onFrame(lastFrame.current)
  }, [items, onFrame])

  const { index, last, goTo, goBy } = useRail({ scroller, list, glide: 0.12, onFrame, onMeasure })
  indexRef.current = index

  /** Brings a card that waits under the others, or that was put away, to the front */
  const uncover = useCallback(
    (card: number) => {
      const current = indexRef.current
      if (card < current) goTo(card)
      else if (card > current + layout.current.shown - 1) goTo(card - layout.current.shown + 1)
      else return false
      return true
    },
    [goTo]
  )

  // Decouple card rendering from `index` updates so crossing card midpoints during a swipe never re-renders cards
  const cardItems = useMemo(
    () =>
      items.map((item, position) => (
        <li
          key={getKey(item)}
          style={{ zIndex: count - position } as CSSProperties}
          // The edge of a waiting card brings it forward: what it links to can't be read yet
          onClickCapture={(event) => {
            if (!uncover(position)) return
            event.preventDefault()
            event.stopPropagation()
          }}
          onFocusCapture={(event) => {
            if (event.target.matches(":focus-visible")) uncover(position)
          }}
        >
          <div className="card-deck-card">{render(item)}</div>
        </li>
      )),
    [items, getKey, render, count, uncover]
  )

  return (
    <section
      aria-label={label}
      data-deck={ready || undefined}
      className={cn(
        BLEED,
        // Two side by side from small tablets, unless two are all there is: then nothing would be left to uncover
        count > 2 && "sm:[--deck-show:2]",
        "card-deck",
        className
      )}
    >
      {/* biome-ignore lint/a11y/noStaticElementInteractions: the arrows are a shortcut, the buttons do the same */}
      <div
        ref={scroller}
        className="card-deck-scroller"
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
          event.preventDefault()
          goBy(event.key === "ArrowRight" ? 1 : -1)
        }}
      >
        <ul ref={list} className="card-deck-list">
          {cardItems}
        </ul>
        {/* Where the row stops. The cards can't say it themselves: the waiting ones aren't at their place in the row */}
        {items.map((item, position) => (
          <span
            key={getKey(item)}
            aria-hidden
            className="card-deck-stop"
            style={{ "--deck-index": position } as CSSProperties}
          />
        ))}
      </div>
      <RailControls
        of="cards"
        fill={fill}
        start={1 / count}
        index={index}
        last={last}
        onMove={goBy}
        className={cn("card-deck-controls", controlsClassName)}
      />
    </section>
  )
}
