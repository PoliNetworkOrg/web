import { type CSSProperties, type ReactNode, useCallback, useEffect, useRef, useState } from "react"
import { RailControls } from "@/components/rail-controls"
import { cn } from "@/lib/utils"
import { deckPose } from "@/utils/deck-pose"
import { type RailFrame, useRail } from "@/utils/rail"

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

function Deck<T>({ items, getKey, render, label, className, controlsClassName }: Parameters<typeof CardDeck<T>>[0]) {
  const scroller = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const fill = useRef<HTMLSpanElement>(null)
  /** How many cards lie side by side in front, as last measured */
  const shown = useRef(1)
  // The cards pile up once the script that moves them is here
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])

  const count = items.length
  const onFrame = useCallback(
    ({ progress, step, width }: RailFrame) => {
      const row = list.current
      const card = row?.firstElementChild
      if (!row || !(card instanceof HTMLElement)) return
      const style = getComputedStyle(row)
      const start = Number.parseFloat(style.paddingLeft)
      const end = Number.parseFloat(style.paddingRight)
      const gap = step - Number.parseFloat(getComputedStyle(card).width)
      shown.current = Math.max(1, Math.round((width - start - end + gap) / step))
      // The row ends with the right gutter and the room for the edges of the pile
      const deck = scroller.current?.parentElement
      const endGutter = deck ? -Number.parseFloat(getComputedStyle(deck).marginRight) : start
      const peek = end - endGutter
      Array.from(row.children).forEach((item, index) => {
        if (!(item instanceof HTMLElement)) return
        const pose = deckPose(index - progress, { shown: shown.current, step, peek })
        item.style.setProperty("--deck-transform", pose.transform)
        item.style.setProperty("--deck-card", String(pose.card))
        item.style.setProperty("--deck-text", String(pose.text))
      })
      if (fill.current) {
        const done = Math.min(1, (progress + shown.current) / count)
        fill.current.style.transform = `translateX(${(done - 1) * 100}%)`
      }
    },
    [count]
  )
  const { index, last, goTo, goBy } = useRail({ scroller, list, glide: 0.12, onFrame })

  /** Brings a card that waits under the others, or that was put away, to the front */
  const uncover = (card: number) => {
    if (card < index) goTo(card)
    else if (card > index + shown.current - 1) goTo(card - shown.current + 1)
    else return false
    return true
  }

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
          {items.map((item, position) => (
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
          ))}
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
