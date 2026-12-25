/** How stiff the spring is, in 1/s: it settles in about half a second, without overshooting */
const STIFFNESS = 13

/** A critically damped spring `time` seconds after leaving `from` towards `to` at `velocity` px/s */
export function springAt(from: number, to: number, velocity: number, time: number, stiffness = STIFFNESS) {
  const distance = from - to
  const push = velocity + stiffness * distance
  const decay = Math.exp(-stiffness * time)
  return {
    position: to + (distance + push * time) * decay,
    velocity: (velocity - stiffness * push * time) * decay,
  }
}

/**
 * The stiffness that carries a thrown row for about `glide` seconds. Any stiffer, and the row would speed up after the
 * finger has let go before it slows down.
 */
export const thrownStiffness = (glide: number) => Math.min(STIFFNESS, 2 / glide)

/**
 * The item a released drag settles on: the one nearest to where its speed would have carried it in `glide` seconds. A
 * quick flick always moves at least one item, however short.
 */
export function settleIndex({
  position,
  start,
  velocity,
  step,
  glide,
  last,
}: {
  position: number
  start: number
  velocity: number
  step: number
  glide: number
  last: number
}) {
  const origin = Math.round(start / step)
  let index = Math.round((position + velocity * glide) / step)
  if (index === origin && Math.abs(velocity) > 250) index += Math.sign(velocity)
  return Math.min(last, Math.max(0, index))
}
