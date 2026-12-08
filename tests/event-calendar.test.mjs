import assert from "node:assert/strict"
import test from "node:test"
import { calendarDayKey, calendarMonth, groupCalendarEvents } from "../src/lib/event-calendar.ts"

const MILAN = "Europe/Rome"
const dateKey = calendarDayKey(MILAN)

test("late UTC events use the next day and month in Milan", () => {
  assert.equal(dateKey(new Date("2026-12-31T23:15:00Z")), "2027-01-01")
  assert.equal(dateKey(new Date("2027-03-31T22:15:00Z")), "2027-04-01")
})

test("groups every event on its local start day, ordered by instant despite differing offsets", () => {
  const events = [
    { id: "late", startsAt: "2027-04-01T10:00:00+02:00" },
    { id: "previous", startsAt: "2027-03-31T21:59:00Z" },
    { id: "early", startsAt: "2027-03-31T22:15:00Z" },
    ...Array.from({ length: 5 }, (_, i) => ({ id: `noon-${i}`, startsAt: `2027-04-01T12:0${i}:00Z` })),
  ]
  const grouped = groupCalendarEvents(events, MILAN)
  assert.deepEqual([...grouped.keys()], ["2027-03-31", "2027-04-01"])
  assert.deepEqual(grouped.get("2027-04-01").map(({ id }) => id), [
    "early", "late", "noon-0", "noon-1", "noon-2", "noon-3", "noon-4",
  ])
  assert.equal(events[0].id, "late")
})

test("month navigation crosses the year and includes leap day", () => {
  const december = new Date("2027-12-01T12:00:00Z")
  assert.equal(calendarMonth(december, 1).toISOString(), "2028-01-01T12:00:00.000Z")
  assert.equal(calendarMonth(december, 3, 0).getUTCDate(), 29)
})
