import { useState } from "react"
import { useTranslations } from "use-intl"
import { Glass } from "@/components/glass"
import { cn } from "@/lib/utils"
import { buildMonths, type Day, type DayKind, type Month, type MonthEvent } from "./data"
import { KIND_CLASSES, KINDS, PANEL } from "./styles"
import { useDates } from "./use-dates"

const MONTHS = buildMonths()
const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6]

/** The legend, each kind a button: pick some and the days of the other kinds fade, so the exams (or the lauree) stand out */
function Legend({ focus, onToggle }: { focus: Set<DayKind>; onToggle: (kind: DayKind) => void }) {
  const t = useTranslations("calendario")
  return (
    <fieldset className="flex flex-wrap justify-center gap-2 sm:gap-3">
      <legend className="sr-only">{t("legend.label")}</legend>
      {KINDS.map((kind) => {
        const pressed = focus.has(kind)
        return (
          <button
            key={kind}
            type="button"
            aria-pressed={pressed}
            onClick={() => onToggle(kind)}
            className={cn(
              "typo-label-medium flex items-center gap-2 rounded-full border bg-background-blur px-3.5 py-2 text-text-primary outline-none backdrop-blur-md transition-[colors,transform] duration-150 focus-visible:ring-2 focus-visible:ring-blue-secondary active:scale-97",
              pressed ? "border-blue-secondary ring-1 ring-blue-secondary" : "border-white/50 hover:border-grey"
            )}
          >
            <span
              aria-hidden
              className={cn("size-4 rounded-full ring-1 ring-grey/50 ring-inset", KIND_CLASSES[kind])}
            />
            {t(`kinds.${kind}`)}
          </button>
        )
      })}
    </fieldset>
  )
}

function DayCell({ day, faded, column }: { day: Day; faded: boolean; column?: number }) {
  const t = useTranslations("calendario")
  const dates = useDates()
  const label = [
    dates.long(day.iso),
    t(`kinds.${day.kind}`),
    day.name ? t(`names.${day.name}`) : null,
    day.graduation ? t(`sites.${day.graduation}`) : null,
    day.jewish ? t("jewish") : null,
  ]
    .filter(Boolean)
    .join(", ")

  return (
    <li
      aria-label={label}
      title={label}
      style={column ? { gridColumnStart: column } : undefined}
      className={cn(
        "relative flex aspect-square items-center justify-center rounded-md text-sm tabular-nums transition-opacity duration-200",
        KIND_CLASSES[day.kind],
        faded && "opacity-20"
      )}
    >
      {day.day}
      {/* T or M: which campuses graduate that day */}
      {day.graduation && (
        <span aria-hidden className="absolute right-0.5 bottom-0 text-[0.55rem] leading-none opacity-80">
          {day.graduation === "milan" ? "M" : "T"}
        </span>
      )}
      {day.jewish && <span aria-hidden className="absolute top-0.5 right-0.5 size-1 rounded-full bg-text-secondary" />}
    </li>
  )
}

function EventLine({ event }: { event: MonthEvent }) {
  const t = useTranslations("calendario")
  const dates = useDates()
  switch (event.type) {
    case "range": {
      const loud = event.kind === "exam"
      return (
        <li className="flex items-baseline gap-2.5">
          <span
            aria-hidden
            className={cn("mt-1.5 size-2.5 shrink-0 self-start rounded-full", KIND_CLASSES[event.kind])}
          />
          <span className={cn("typo-body-medium", loud ? "font-semibold text-text-primary" : "text-text-secondary")}>
            <span className="text-text-primary">{dates.range(event.from, event.to)}</span> · {t(`ranges.${event.key}`)}
          </span>
        </li>
      )
    }
    case "graduation":
      return (
        <li className="flex items-baseline gap-2.5">
          <span
            aria-hidden
            className={cn("mt-1.5 size-2.5 shrink-0 self-start rounded-full", KIND_CLASSES[event.level])}
          />
          <span className="typo-body-medium text-text-secondary">
            <span className="text-text-primary">{dates.day(event.date)}</span> · {t(`kinds.${event.level}`)},{" "}
            {t(`sites.${event.site}`)}
          </span>
        </li>
      )
    case "holiday":
      return (
        <li className="flex items-baseline gap-2.5">
          <span aria-hidden className={cn("mt-1.5 size-2.5 shrink-0 self-start rounded-full", KIND_CLASSES.holiday)} />
          <span className="typo-body-medium text-text-secondary">
            <span className="text-text-primary">{dates.day(event.date)}</span> · {t(`names.${event.key}`)}
          </span>
        </li>
      )
    case "semester":
      return (
        <li className="flex items-baseline gap-2.5">
          <span aria-hidden className={cn("mt-1.5 size-2.5 shrink-0 self-start rounded-full", KIND_CLASSES.lesson)} />
          <span className="typo-body-medium font-semibold text-text-primary">
            {dates.day(event.date)} · {t(`names.${event.key}`)}
          </span>
        </li>
      )
  }
}

function MonthCard({ month, focus }: { month: Month; focus: Set<DayKind> }) {
  const dates = useDates()
  const hasExams = month.days.some((day) => day.kind === "exam")
  return (
    <Glass className={cn(PANEL, "flex flex-col gap-4", hasExams && "border-green/60")}>
      <h3 className="typo-title-large text-text-primary capitalize">{dates.month(month.year, month.month)}</h3>
      <div>
        <ol aria-hidden className="mb-1.5 grid grid-cols-7 gap-1 text-center">
          {WEEKDAYS.map((index) => (
            <li key={index} className="typo-label-small text-text-secondary uppercase">
              {dates.weekday(index)}
            </li>
          ))}
        </ol>
        <ol className="grid grid-cols-7 gap-1">
          {month.days.map((day, index) => (
            <DayCell
              key={day.iso}
              day={day}
              // The first day starts under its weekday (the calendar starts on the 14th of September)
              column={index === 0 ? day.weekday + 1 : undefined}
              faded={focus.size > 0 && !focus.has(day.kind)}
            />
          ))}
        </ol>
      </div>
      {month.events.length > 0 && (
        <ul className="flex flex-col gap-2 border-grey/40 border-t pt-4">
          {month.events.map((event, index) => (
            <EventLine key={`${event.type}-${index}`} event={event} />
          ))}
        </ul>
      )}
    </Glass>
  )
}

/** Day by day: the legend, then a card for each month with its days painted and what happens in it listed */
export function Months() {
  const [focus, setFocus] = useState<Set<DayKind>>(() => new Set())
  const toggle = (kind: DayKind) =>
    setFocus((current) => {
      const next = new Set(current)
      if (!next.delete(kind)) next.add(kind)
      return next
    })

  return (
    <div className="flex flex-col gap-10">
      <Legend focus={focus} onToggle={toggle} />
      <ol className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {MONTHS.map((month) => (
          <li key={month.key} className="flex flex-col [&>*]:flex-1">
            <MonthCard month={month} focus={focus} />
          </li>
        ))}
      </ol>
    </div>
  )
}
