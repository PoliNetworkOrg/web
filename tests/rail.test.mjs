import assert from "node:assert/strict"
import test from "node:test"
import { deckCut, deckPose } from "../src/utils/deck-pose.ts"
import { settleIndex, springAt } from "../src/utils/rail-physics.ts"

test("the spring starts where the drag left it, at its speed, and lands on the target without passing it", () => {
  const start = springAt(100, 400, 900, 0)
  assert.equal(start.position, 100)
  assert.equal(start.velocity, 900)
  let previous = 100
  for (let time = 0; time <= 1; time += 1 / 60) {
    const { position } = springAt(100, 400, 0, time)
    assert.ok(position >= previous && position <= 400, `${position} at ${time}s`)
    previous = position
  }
  assert.ok(Math.abs(springAt(100, 400, 0, 0.6).position - 400) < 2, "it settles in about half a second")
})

test("interrupting the spring keeps its speed", () => {
  const half = springAt(0, 300, 0, 0.1)
  const back = springAt(half.position, 0, half.velocity, 0)
  assert.equal(back.position, half.position)
  assert.equal(back.velocity, half.velocity)
})

test("a released drag settles on the nearest item, a flick moves at least one, and neither leaves the row", () => {
  const release = (from) => settleIndex({ start: 0, velocity: 0, step: 300, glide: 0.12, last: 3, ...from })
  assert.equal(release({ position: 120 }), 0)
  assert.equal(release({ position: 180 }), 1)
  assert.equal(release({ position: 40, velocity: 400 }), 1)
  assert.equal(release({ start: 600, position: 580, velocity: -400 }), 1)
  assert.equal(release({ start: 900, position: 900, velocity: 5000 }), 3)
  assert.equal(release({ position: 0, velocity: -5000 }), 0)
})

const pose = (position, shown = 1) => deckPose(position, { shown, step: 311, peek: 28 })

test("the cards in front are whole, the waiting ones have no text to show through the glass", () => {
  assert.deepEqual(pose(0), { transform: "none", card: 1, text: 1 })
  assert.deepEqual(pose(-0.5), pose(0), "a card put away slides without tipping")
  assert.equal(pose(1).text, 0)
  assert.equal(pose(1).card, 1)
  assert.equal(pose(2, 3).text, 1, "three in front: the third is one of them")
  assert.equal(pose(3, 3).text, 0)
  assert.equal(pose(5).card, 0, "past the visible edges a card is not drawn")
})

test("a waiting card grows into its place with no jump", () => {
  let previous = pose(1).text
  for (let position = 1; position >= 0; position -= 0.05) {
    const { text } = pose(position)
    assert.ok(text >= previous)
    previous = text
  }
  assert.equal(pose(0.001).transform, "translateX(-0.29px) scale(1.0000)")
})

const box = { shown: 1, step: 311, peek: 28, width: 299, height: 200, radius: 32 }
/** The left, top, right and bottom of the hole a waiting card has, in its own coordinates */
const hole = (position, options) => {
  const [, path] = deckCut(position, { ...box, ...options }).split("Z")
  const [left, top] = path.match(/^M(\S+) (\S+?)H/).slice(1).map(Number)
  const [right, bottom] = [...path.matchAll(/A\S+ \S+ 0 0 1 (\S+) ([\d.-]+)/g)].map((arc) => arc.slice(1).map(Number)).reduce(([x, y], [a, b]) => [Math.max(x, a), Math.max(y, b)])
  return { left, top, right, bottom }
}

test("only the edge a card shows past the one before it is drawn", () => {
  assert.equal(deckCut(0, box), "none", "the card in front is whole")
  assert.equal(deckCut(-1, box), "none")
  assert.equal(deckCut(1, { ...box, shown: 2 }), "none", "two in front: the second is one of them")
  const next = hole(1)
  const edge = 28 * (1 - 0.5 ** 1.5)
  assert.ok(Math.abs(next.right - (299 - edge / 0.98)) < 0.02)
  assert.ok(next.top < 0 && next.bottom > 200, "the card before is larger")
  assert.ok(hole(3).right >= 298.99, "past the visible edges a card is covered whole")
})

test("the hole follows the front card out as it is put away", () => {
  let previous = hole(1).right
  for (let position = 0.9; position > 0.1; position -= 0.1) {
    const { right } = hole(position)
    assert.ok(right < previous)
    previous = right
  }
  assert.ok(hole(0.001).right < 0, "in its place, a card is whole")
})
