import assert from "node:assert/strict"
import test from "node:test"
import {
  calendarDayKey,
  eventDays,
  eventsOnDays,
  groupEventsByDay,
  hasStarted,
  monthGridDays,
  shiftEventMonth,
  spansDays,
} from "../src/lib/event-schedule.ts"

test("grouping uses the Milan date and sorts events by their actual start time", () => {
  const events = [
    { id: "later", startsAt: "2027-04-01T10:00:00+02:00" },
    { id: "earlier", startsAt: "2027-03-31T22:30:00Z" },
    { id: "previous", startsAt: "2027-03-31T21:59:00Z" },
  ]
  const grouped = groupEventsByDay(events, "Europe/Rome", "2027-01-01")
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

const ROME = "Europe/Rome"
const ids = (map) => Object.fromEntries([...map].map(([day, events]) => [day, events.map(({ id }) => id)]))

test("a multi-day event is on each of its days, one without an end only on its start day", () => {
  assert.deepEqual(
    eventDays({ startsAt: "2027-03-27T18:00:00+01:00", endsAt: "2027-03-29T02:00:00+02:00" }, ROME, "2027-01-01"),
    ["2027-03-27", "2027-03-28", "2027-03-29"]
  )
  assert.deepEqual(eventDays({ startsAt: "2027-03-27T18:00:00+01:00", endsAt: null }, ROME, "2027-01-01"), [
    "2027-03-27",
  ])
  // 22:30 UTC on the 27th is already the 28th in Rome
  assert.deepEqual(eventDays({ startsAt: "2027-03-27T10:00:00Z", endsAt: "2027-03-27T23:30:00Z" }, ROME, "2027-01-01"), [
    "2027-03-27",
    "2027-03-28",
  ])
})

test("an event in progress is listed once, under today, and the calendar marks only its days from today", () => {
  const events = [
    { id: "festival", startsAt: "2026-12-08T10:00:00+01:00", endsAt: "2026-12-11T20:00:00+01:00" },
    { id: "late", startsAt: "2026-12-08T22:00:00+01:00", endsAt: null },
    { id: "talk", startsAt: "2026-12-10T18:00:00+01:00", endsAt: "2026-12-10T20:00:00+01:00" },
  ]
  assert.deepEqual(ids(groupEventsByDay(events, ROME, "2026-12-09")), {
    "2026-12-09": ["festival", "late"],
    "2026-12-10": ["talk"],
  })
  assert.deepEqual(ids(eventsOnDays(events, ROME, "2026-12-09")), {
    "2026-12-09": ["festival", "late"],
    "2026-12-10": ["festival", "talk"],
    "2026-12-11": ["festival"],
  })
})

test("in progress and multi-day are read against the server's clock and Rome's days", () => {
  const event = { startsAt: "2026-12-08T23:30:00+01:00", endsAt: "2026-12-09T01:00:00+01:00" }
  assert.equal(hasStarted(event, "2026-12-08T22:29:00Z"), false)
  assert.equal(hasStarted(event, "2026-12-08T22:30:00Z"), true)
  assert.equal(spansDays(event, ROME), true)
  assert.equal(spansDays({ ...event, endsAt: "2026-12-08T23:59:00+01:00" }, ROME), false)
  assert.equal(spansDays({ ...event, endsAt: null }, ROME), false)
})
