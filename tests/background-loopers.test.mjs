import assert from "node:assert/strict"
import test from "node:test"

const { DESKTOP_FOOTER, DESKTOP_FRAMES, MOBILE_FOOTER, MOBILE_FRAMES } = await import(
  "../src/components/background/figma-frames.ts"
)

/** The outer band of the width each looper stays within, as in scene.ts */
const EDGE = 0.3

const frames = [
  ["desktop footer", DESKTOP_FOOTER],
  ["mobile footer", MOBILE_FOOTER],
  ...Object.entries(DESKTOP_FRAMES).map(([name, frame]) => [`desktop ${name}`, frame]),
  ...Object.entries(MOBILE_FRAMES).map(([name, frame]) => [`mobile ${name}`, frame]),
]

test("loopers keep to the edges, apart from each other and out of the footer's region", () => {
  for (const [name, frame] of frames) {
    const loopers = frame.shapes
      .filter(([variant]) => variant === "looper")
      // whatever its rotation, a looper reaches half its larger side from its centre
      .map(([, x, y, w, h]) => ({ x, y, r: Math.max(w, h) / 2 }))
    // a frame drawn with its footer places the two regions apart: content loopers are compared among themselves
    const inFooter = (looper) => frame.footer === 0 || (frame.footer < frame.height && looper.y >= frame.footer)
    for (const looper of loopers) {
      const where = `${name}: looper at ${looper.x},${looper.y}`
      const left = looper.x < frame.width / 2
      // no single lines across the middle
      if (left) assert.ok(looper.x + looper.r <= frame.width * EDGE + 1, `${where} reaches the middle`)
      else assert.ok(looper.x - looper.r >= frame.width * (1 - EDGE) - 1, `${where} reaches the middle`)
      if (!inFooter(looper)) assert.ok(looper.y + looper.r <= frame.footer, `${where} reaches into the footer`)
    }
    for (const [i, a] of loopers.entries())
      for (const b of loopers.slice(i + 1)) {
        if (inFooter(a) !== inFooter(b)) continue
        assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= a.r + b.r, `${name}: loopers at ${a.x},${a.y} and ${b.x},${b.y} overlap`)
      }
  }
})
