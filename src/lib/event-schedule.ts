import type { UpcomingEvent } from "./association-events"

type Scheduled = Pick<UpcomingEvent, "startsAt" | "endsAt">

export function calendarDayKey(timeZone: string) {
  const format = new Intl.DateTimeFormat("en", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" })
  return (date: Date) => {
    const parts = format.formatToParts(date)
    return ["year", "month", "day"].map((type) => parts.find((part) => part.type === type)?.value).join("-")
  }
}

const byStart = <T extends Scheduled>(events: T[]) =>
  [...events].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))

/** The day after a `YYYY-MM-DD` key, computed at noon UTC so that no time zone or summer time can shift it. */
function nextDay(key: string) {
  const [year = 0, month = 1, day = 1] = key.split("-").map(Number)
  return new Date(Date.UTC(year, month - 1, day + 1, 12)).toISOString().slice(0, 10)
}

/**
 * The days, from `today` on, that an event takes place on in `timeZone`: from its start day to its end day. An event
 * without an end takes its start day; one that started before today is on today too, since the backend still lists it.
 */
export function eventDays(event: Scheduled, timeZone: string, today: string) {
  const dayKey = calendarDayKey(timeZone)
  const start = dayKey(new Date(event.startsAt))
  const end = event.endsAt ? dayKey(new Date(event.endsAt)) : start
  const days = [start > today ? start : today]
  // The backend caps an event at a month; the bound only guards against a malformed range.
  while (days.length < 62) {
    const last = days.at(-1) as string
    if (last >= end) break
    days.push(nextDay(last))
  }
  return days
}

/**
 * The list of events: each one once, under the first day it is on from `today` (so an event in progress sits under
 * today, not under the day it started), soonest first.
 */
export function groupEventsByDay<T extends Scheduled>(events: T[], timeZone: string, today: string) {
  const byDay = new Map<string, T[]>()
  for (const event of byStart(events)) {
    const [key] = eventDays(event, timeZone, today) as [string]
    const day = byDay.get(key)
    if (day) day.push(event)
    else byDay.set(key, [event])
  }
  return byDay
}

/** Every day from `today` with the events taking place on it, a multi-day event on each of its days, in day order. */
export function eventsOnDays<T extends Scheduled>(events: T[], timeZone: string, today: string) {
  const onDay = new Map<string, T[]>()
  for (const event of byStart(events)) {
    for (const key of eventDays(event, timeZone, today)) onDay.set(key, [...(onDay.get(key) ?? []), event])
  }
  return new Map([...onDay].sort(([a], [b]) => (a < b ? -1 : 1)))
}

/** Whether the event started before `now` (an ISO instant from the server, so the page renders the same everywhere). */
export const hasStarted = (event: Scheduled, now: string) => Date.parse(event.startsAt) <= Date.parse(now)

/** Whether the event ends on a later day than it starts, in `timeZone`. */
export function spansDays(event: Scheduled, timeZone: string) {
  if (!event.endsAt) return false
  const dayKey = calendarDayKey(timeZone)
  return dayKey(new Date(event.endsAt)) !== dayKey(new Date(event.startsAt))
}

export function shiftEventMonth(month: string, delta: number) {
  const [year = 0, number = 1] = month.split("-").map(Number)
  return new Date(Date.UTC(year, number - 1 + delta, 1, 12)).toISOString().slice(0, 7)
}

/** The calendar starts on Monday; cells outside the month are included for alignment. */
export function monthGridDays(month: string) {
  const [year = 0, number = 1] = month.split("-").map(Number)
  const first = new Date(Date.UTC(year, number - 1, 1, 12))
  const leadingDays = (first.getUTCDay() + 6) % 7
  const daysInMonth = new Date(Date.UTC(year, number, 0, 12)).getUTCDate()
  const length = Math.ceil((leadingDays + daysInMonth) / 7) * 7
  return Array.from({ length }, (_, index) => new Date(Date.UTC(year, number - 1, index + 1 - leadingDays, 12)))
}
