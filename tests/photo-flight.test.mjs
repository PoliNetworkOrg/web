import assert from "node:assert/strict"
import test from "node:test"
import { coverPose } from "../src/utils/photo-flight.ts"

const numbers = (text) => text.match(/-?[\d.]+/g).map(Number)

/** Where the uncropped part of the photo ends up on screen */
function shownBox(frame, place, position) {
  const { transform, clipPath } = coverPose(frame, place, position)
  const [x, y, scale] = numbers(transform)
  const [top, right, bottom, left] = numbers(clipPath)
  return {
    left: place.left + x + left * scale,
    top: place.top + y + top * scale,
    width: (place.width - left - right) * scale,
    height: (place.height - top - bottom) * scale,
  }
}

const near = (box, frame) => {
  for (const side of ["left", "top", "width", "height"]) assert.ok(Math.abs(box[side] - frame[side]) < 0.5, `${side}: ${box[side]}, not ${frame[side]}`)
}

test("a photo starts its flight exactly over its thumbnail, whatever the two are cropped to", () => {
  const frame = { left: 40, top: 300, width: 292, height: 219 }
  near(shownBox(frame, { left: 16, top: 200, width: 343, height: 229 }), frame)
  near(shownBox(frame, { left: 60, top: 80, width: 320, height: 480 }), frame)
  near(shownBox(frame, { left: 60, top: 80, width: 320, height: 480 }, "50% 30%"), frame)
})

test("the crop follows the thumbnail's own position", () => {
  const frame = { left: 0, top: 0, width: 300, height: 200 }
  const [top, , bottom] = numbers(coverPose(frame, { left: 0, top: 0, width: 300, height: 400 }, "50% 30%").clipPath)
  assert.equal(top, 60)
  assert.equal(bottom, 140)
})
