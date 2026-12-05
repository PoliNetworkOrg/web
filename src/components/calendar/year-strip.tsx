import { useTranslations } from "use-intl"
import { cn } from "@/lib/utils"
import { daysBetween } from "./data"
import { KIND_CLASSES } from "./styles"
import { useDates } from "./use-dates"

/** The year laid out end to end, each stretch as long as its days: it tiles `YEAR` */
const SEGMENTS = [
  { key: "first", kind: "lesson", from: "2026-09-14", to: "2026-12-23" },
  { key: "christmas", kind: "vacation", from: "2026-12-24", to: "2027-01-10" },
  { key: "winter", kind: "exam", from: "2027-01-11", to: "2027-02-21" },
  { key: "second", kind: "lesson", from: "2027-02-22", to: "2027-06-06" },
  { key: "summer", kind: "exam", from: "2027-06-07", to: "2027-07-31" },
  { key: "break", kind: "vacation", from: "2027-08-01", to: "2027-08-24" },
  { key: "september", kind: "exam", from: "2027-08-25", to: "2027-09-11" },
] as const

/** The whole year in one bar: lessons, the three exam sessions, the breaks */
export function YearStrip() {
  const t = useTranslations("calendario")
  const dates = useDates()

  return (
    <ol className="flex h-16 w-full gap-1 sm:h-20">
      {SEGMENTS.map(({ key, kind, from, to }) => (
        <li
          key={key}
          style={{ flexGrow: daysBetween(from, to), flexBasis: 0 }}
          title={`${t(`strip.${key}`)}: ${dates.range(from, to)}`}
          className={cn(
            "typo-label-small sm:typo-label-medium flex min-w-0 flex-col items-center justify-center overflow-hidden rounded-lg px-1 text-center",
            KIND_CLASSES[kind]
          )}
        >
          <span className="max-w-full truncate max-sm:sr-only">{t(`strip.${key}`)}</span>
          <span className="max-w-full truncate font-normal max-lg:sr-only">{dates.range(from, to)}</span>
        </li>
      ))}
    </ol>
  )
}
