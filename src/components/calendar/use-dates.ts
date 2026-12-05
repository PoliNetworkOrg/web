import { type DateTimeFormatOptions, useFormatter } from "use-intl"
import { parseDate } from "./data"

/** Dates as they read in the language of the page, from the `YYYY-MM-DD` of the data */
export function useDates() {
  const format = useFormatter()
  return {
    /** 11 gen */
    day: (iso: string) => format.dateTime(parseDate(iso), { day: "numeric", month: "short" }),
    /** 11 gennaio 2027 */
    long: (iso: string) => format.dateTime(parseDate(iso), { day: "numeric", month: "long", year: "numeric" }),
    /** 11 gen – 17 feb 2027, 18–20 feb, or just the day when there is one. The year, if asked, ends the range. */
    range: (from: string, to: string, year = false) => {
      const start = parseDate(from)
      const end = parseDate(to)
      const dayMonth: DateTimeFormatOptions = { day: "numeric", month: "short" }
      const withYear: DateTimeFormatOptions = { ...dayMonth, year: "numeric" }
      const sameYear = from.slice(0, 4) === to.slice(0, 4)
      const sameMonth = from.slice(0, 7) === to.slice(0, 7)
      if (from === to) return format.dateTime(end, year ? withYear : dayMonth)
      // Formatting each end on its own: `formatRange` pads the days with a zero in Italian ("07–09 giu")
      const first = sameMonth
        ? format.dateTime(start, { day: "numeric" })
        : format.dateTime(start, year && !sameYear ? withYear : dayMonth)
      return `${first}${sameMonth ? "–" : " – "}${format.dateTime(end, year ? withYear : dayMonth)}`
    },
    /** January */
    month: (year: number, month: number) =>
      format.dateTime(new Date(Date.UTC(year, month - 1, 1, 12)), { month: "long", year: "numeric" }),
    /** Weekday initial, Monday first */
    weekday: (index: number, style: "narrow" | "long" = "narrow") =>
      format.dateTime(new Date(Date.UTC(2024, 0, 1 + index, 12)), { weekday: style }),
  }
}
