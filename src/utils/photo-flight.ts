type Box = { left: number; top: number; width: number; height: number }

/**
 * The transform and the crop that lay a whole photo, now in `place`, over its thumbnail in `frame`, which shows it with
 * `object-fit: cover` at `position` ("50% 30%"). The photo's `transform-origin` is its top left corner.
 */
export function coverPose(frame: Box, place: Box, position = "50% 50%", radius = 20) {
  const [x = 50, y = 50] = position.split(" ").map((share) => Number.parseFloat(share))
  const scale = Math.max(frame.width / place.width, frame.height / place.height)
  // What the frame cuts off on each side, in px of the photo in its place
  const left = ((place.width - frame.width / scale) * x) / 100
  const top = ((place.height - frame.height / scale) * y) / 100
  const right = place.width - frame.width / scale - left
  const bottom = place.height - frame.height / scale - top
  const crop = [top, right, bottom, left].map((side) => `${Math.max(0, side).toFixed(2)}px`).join(" ")
  return {
    transform: `translate(${(frame.left - left * scale - place.left).toFixed(2)}px, ${(frame.top - top * scale - place.top).toFixed(2)}px) scale(${scale.toFixed(4)})`,
    clipPath: `inset(${crop} round ${(radius / scale).toFixed(2)}px)`,
  }
}
