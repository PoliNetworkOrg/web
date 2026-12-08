import type { UpcomingEvent } from "./association-events"

export function calendarDayKey(timeZone: string) {
  const format = new Intl.DateTimeFormat("en", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" })
  return (date: Date) => {
    const parts = format.formatToParts(date)
    return ["year", "month", "day"].map((type) => parts.find((part) => part.type === type)?.value).join("-")
  }
}

export function groupEventsByDay(events: UpcomingEvent[], timeZone: string) {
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
