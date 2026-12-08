import type { UpcomingEvent } from "./association-events"

export function calendarDayKey(timeZone: string) {
  const format = new Intl.DateTimeFormat("en", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" })
  return (date: Date) => {
    const parts = format.formatToParts(date)
    return ["year", "month", "day"].map((type) => parts.find((part) => part.type === type)?.value).join("-")
  }
}

/** Group by the local start date. Compare instants so offsets don't affect event order. */
export function groupCalendarEvents(events: UpcomingEvent[], timeZone: string) {
  const byDay = new Map<string, UpcomingEvent[]>()
  const dayKey = calendarDayKey(timeZone)
  for (const event of [...events].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))) {
    const key = dayKey(new Date(event.startsAt))
    const day = byDay.get(key)
    if (day) day.push(event)
    else byDay.set(key, [event])
  }
  return byDay
}

export function calendarMonth(anchor: Date, offset: number, day = 1) {
  return new Date(Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth() + offset, day, 12))
}
