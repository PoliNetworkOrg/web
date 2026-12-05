import assert from "node:assert/strict"
import test from "node:test"
import { buildMonths } from "../src/components/calendar/data.ts"

const days = buildMonths().flatMap((month) => month.days)

test("November 3–6 show both exams and lessons", () => {
  const mixedDays = days.filter(({ fill, tail }) => fill === "exam" && tail === "lesson")
  assert.deepEqual(
    mixedDays.map(({ iso }) => iso),
    ["2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06"]
  )
})

test("September 10 includes exams and September 11 only has other activities", () => {
  const lastTwoDays = days.slice(-2).map(({ iso, fill, tail }) => ({ iso, fill, tail }))
  assert.deepEqual(lastTwoDays, [
    { iso: "2027-09-10", fill: "exam", tail: "activity" },
    { iso: "2027-09-11", fill: "activity", tail: undefined },
  ])
})
