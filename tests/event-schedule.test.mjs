import assert from "node:assert/strict"
import test from "node:test"
import { calendarDayKey, groupEventsByDay, monthGridDays, shiftEventMonth } from "../src/lib/event-schedule.ts"

test("grouping uses the Milan date and sorts events by their actual start time", () => {
  const events = [
    { id: "later", startsAt: "2027-04-01T10:00:00+02:00" },
    { id: "earlier", startsAt: "2027-03-31T22:30:00Z" },
    { id: "previous", startsAt: "2027-03-31T21:59:00Z" },
  ]
  const grouped = groupEventsByDay(events, "Europe/Rome")
  assert.deepEqual([...grouped.keys()], ["2027-03-31", "2027-04-01"])
  assert.deepEqual(grouped.get("2027-04-01").map(({ id }) => id), ["earlier", "later"])
  assert.equal(events[0].id, "later")
})

test("today in Rome respects the local day across New Year", () => {
  assert.equal(calendarDayKey("Europe/Rome")(new Date("2026-12-31T23:10:00Z")), "2027-01-01")
})

test("the month starts on Monday, pads its last week and includes leap day", () => {
  const days = monthGridDays("2028-02")
  assert.equal(days[0].toISOString().slice(0, 10), "2028-01-31")
  assert.equal(days.at(-1).toISOString().slice(0, 10), "2028-03-05")
  assert.equal(days.filter((date) => date.getUTCMonth() === 1).length, 29)
  assert.equal(days.length % 7, 0)
  assert.equal(shiftEventMonth("2027-12", 1), "2028-01")
})
