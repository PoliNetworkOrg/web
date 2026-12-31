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

/** Room left around a card's own box, so that its focus ring is not cut */
const CUT_MARGIN = 24

type CardBox = { shown: number; step: number; peek: number; width: number; height: number; radius: number }

/** Where the right edge of a card is, from the one of the last card in front, and how large it is drawn */
function rightEdge(position: number, { shown, step, peek }: CardBox) {
  const depth = position - (shown - 1)
  if (depth <= 0) return { right: depth * step, scale: 1 }
  const edge = between(0, depth, VISIBLE_EDGES) / VISIBLE_EDGES
  return { right: peek * (1 - (1 - edge) ** 1.5), scale: 1 - SHRINK * edge * VISIBLE_EDGES }
}

/**
 * The `clip-path` that leaves out of a waiting card what the card before it covers: the cards are see-through, and the
 * outlines of the pile would cross the text of the one in front. It is the card's box with a hole in the shape of the
 * other card, in the card's own coordinates (`deckPose` scales it from the middle of its right side).
 */
export function deckCut(position: number, box: CardBox) {
  if (position - (box.shown - 1) <= 0) return "none"
  const { width, height, radius } = box
  const own = rightEdge(position, box)
  const over = rightEdge(position - 1, box)
  const size = over.scale / own.scale
  const right = width + (over.right - own.right) / own.scale
  const left = right - width * size
  const top = (height * (1 - size)) / 2
  const bottom = height - top
  const r = radius * size
  const [x0, x1, y0, y1] = [-CUT_MARGIN, width + CUT_MARGIN, -CUT_MARGIN, height + CUT_MARGIN]
  // Gone past the left of the card, the other one covers nothing
  if (right <= x0) return "none"
  const n = (value: number) => value.toFixed(2)
  const arc = (x: number, y: number) => `A${n(r)} ${n(r)} 0 0 1 ${n(x)} ${n(y)}`
  const hole = `M${n(left + r)} ${n(top)}H${n(right - r)}${arc(right, top + r)}V${n(bottom - r)}${arc(right - r, bottom)}H${n(left + r)}${arc(left, bottom - r)}V${n(top + r)}${arc(left + r, top)}Z`
  return `path(evenodd, "M${n(x0)} ${n(y0)}H${n(x1)}V${n(y1)}H${n(x0)}Z${hole}")`
}
