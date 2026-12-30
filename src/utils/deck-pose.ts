const between = (min: number, value: number, max: number) => Math.min(max, Math.max(min, value))

/** Cards that show an edge behind the front ones; the ones after them are out of sight */
const VISIBLE_EDGES = 2
/** How much smaller each card behind is. Kept slight: a zoom on top of the sideways movement causes motion sickness */
const SHRINK = 0.02

/**
 * How a card of the deck looks when it is `position` places from the start of the row (0 is the first in front, 1 the
 * next, -1 the one just put away; anything in between while moving). `card` and `text` are opacities: the text of a
 * waiting card is gone, or it would show through the glass of the one in front.
 */
export function deckPose(position: number, { shown, step, peek }: { shown: number; step: number; peek: number }) {
  // How deep in the pile: 0 once it lies in front
  const depth = position - (shown - 1)
  // In front or put away, a card only slides: tipping it as it leaves causes motion sickness
  if (depth <= 0) return { transform: "none", card: 1, text: 1 }
  const edge = between(0, depth, VISIBLE_EDGES) / VISIBLE_EDGES
  // `position: sticky` already holds the card back at `peek` px past the front one, until its own place is nearer
  const held = Math.min(depth * step, peek)
  const wanted = peek * (1 - (1 - edge) ** 1.5)
  return {
    transform: `translateX(${(wanted - held).toFixed(2)}px) scale(${(1 - SHRINK * edge * VISIBLE_EDGES).toFixed(4)})`,
    card: between(0, VISIBLE_EDGES + 1 - depth, 1),
    text: between(0, 1.2 - depth * 1.45, 1),
  }
}
