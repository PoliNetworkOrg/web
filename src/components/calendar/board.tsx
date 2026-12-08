import type { CSSProperties } from "react"
import { LuGraduationCap } from "react-icons/lu"
import { useFormatter, useTranslations } from "use-intl"
import { Glass } from "@/components/glass"
import { TIME_ZONE } from "@/i18n"
import type { UpcomingEvent } from "@/lib/association-events"
import { groupCalendarEvents } from "@/lib/event-calendar"
import { cn } from "@/lib/utils"
import { buildMonths, type Day, type Month, parseDate } from "./data"
import { EventDay } from "./event-day"
import { FILL_CLASSES, SATURDAY_CLASSES, TAIL_CLASSES } from "./styles"

const MONTHS = buildMonths()
const CALENDAR_DAYS = new Set(MONTHS.flatMap((month) => month.days.map((day) => day.iso)))

/**
 * The months in the groups of the PDF's phone edition, three at a time (the summer four), each under its own band:
 * `span` is in quarters of a month's column. A phone shows one group per row, a tablet two, a wide screen all four.
 */
const GROUPS = [
  { from: 0, to: 3, bands: [{ key: "firstSemester", span: 12, fill: undefined }] },
  {
    from: 3,
    to: 6,
    bands: [
      { key: "firstSemester", span: 7, fill: undefined },
      { key: "exams", span: 5, fill: "exam" },
    ],
  },
  { from: 6, to: 9, bands: [{ key: "secondSemester", span: 12, fill: undefined }] },
  {
    from: 9,
    to: 13,
    bands: [
      { key: "secondSemester", span: 4, fill: undefined },
      { key: "exams", span: 4, fill: "exam" },
      { key: "summerBreak", span: 4, fill: "vacation" },
      { key: "exams", span: 4, fill: "exam" },
    ],
  },
] as const

const LEGEND = [
  { key: "lesson", swatch: FILL_CLASSES.lesson },
  { key: "exam", swatch: FILL_CLASSES.exam },
  { key: "midterm", swatch: TAIL_CLASSES.midterm },
  { key: "activity", swatch: TAIL_CLASSES.activity },
  { key: "master", swatch: FILL_CLASSES.master },
  { key: "bachelor", swatch: FILL_CLASSES.bachelor },
  { key: "saturday", swatch: SATURDAY_CLASSES },
  { key: "holiday", swatch: FILL_CLASSES.holiday },
  { key: "vacation", swatch: FILL_CLASSES.vacation },
  { key: "oral", swatch: FILL_CLASSES.oral },
] as const

const CELL =
  "relative flex h-5.5 items-center overflow-hidden whitespace-nowrap rounded-md text-[11px] uppercase leading-none 2xl:h-5 2xl:text-[10px]"

function DayCell({ day, weekday, events }: { day: Day; weekday: string; events?: UpcomingEvent[] }) {
  const t = useTranslations("calendario")
  const saturday = day.weekday === 5 && day.fill !== "holiday"
  // The PDF paints a mixed day as a full-width base colour with the other category laid over its left part
  const saturdayOnActivity = saturday && (day.tail === "activity" || day.fill === "activity")
  const base = day.tail === "activity" ? "activity" : day.tail ? "lesson" : day.fill
  const overlay =
    day.tail === "activity" || day.tail === "lesson" ? day.fill : day.tail === "midterm" ? "midterm" : null
  const overlayWidth = day.tail === "activity" ? (saturday ? "w-[78%]" : "w-[55%]") : "w-[62%]"
  const text = `${day.day} ${weekday}`
  const label = day.label ? t(`labels.${day.label}`) : null
  const site = day.graduation ? t(`sites.${day.graduation}`) : null

  const content = (
    <>
      {overlay && (
        <span
          aria-hidden
          className={cn(
            "absolute inset-y-0 left-0 rounded-r-md",
            overlayWidth,
            overlay === "midterm" ? TAIL_CLASSES.midterm : FILL_CLASSES[overlay]
          )}
        />
      )}
      {saturday ? (
        <span
          className={cn(
            "relative flex h-full items-center rounded-md px-2",
            "min-w-fit",
            saturdayOnActivity ? "w-[55%]" : "w-[45%]",
            SATURDAY_CLASSES
          )}
        >
          {text}
        </span>
      ) : (
        <span className="relative px-2">{text}</span>
      )}
      {(label || site) && (
        <span
          className={cn(
            "relative ml-auto flex items-center gap-1 pr-1.5 text-[8px]",
            day.label === "jewish" ? "text-rose-600 dark:text-rose-300" : "opacity-80"
          )}
        >
          {day.graduation && <LuGraduationCap aria-hidden className="size-2.5" />}
          {site ?? label}
        </span>
      )}
    </>
  )

  return (
    <li style={{ gridRow: day.day }} className={cn(CELL, FILL_CLASSES[base])}>
      {events?.length ? (
        <EventDay date={parseDate(day.iso)} events={events}>
          {content}
        </EventDay>
      ) : (
        content
      )}
    </li>
  )
}

function MonthColumn({ month, eventsByDay }: { month: Month; eventsByDay?: Map<string, UpcomingEvent[]> }) {
  const format = useFormatter()
  return (
    <ol
      aria-label={format.dateTime(parseDate(`${month.key}-01`), { month: "long", year: "numeric" })}
      className="grid grid-rows-[repeat(31,minmax(0,1fr))] gap-y-0.75"
    >
      {month.days.map((day) => (
        <DayCell
          key={day.iso}
          day={day}
          weekday={format.dateTime(parseDate(day.iso), { weekday: "short" })}
          events={eventsByDay?.get(day.iso)}
        />
      ))}
    </ol>
  )
}

/** The Politecnico's calendar as the PDF prints it: bands, months with each day on its own line, then the legend */
export function Calendar({ events }: { events?: UpcomingEvent[] | null }) {
  const t = useTranslations("calendario")
  const format = useFormatter()
  const eventsByDay = events ? groupCalendarEvents(events, TIME_ZONE) : undefined
  const hasEvents = eventsByDay && [...eventsByDay.keys()].some((day) => CALENDAR_DAYS.has(day))

  return (
    <Glass className="mx-auto w-full max-w-450 overflow-hidden rounded-rectangles border-white/50 bg-background-blur p-3 sm:p-5">
      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-[3fr_3fr_3fr_4fr]">
        {GROUPS.map(({ from, to, bands }) => {
          const months = MONTHS.slice(from, to)
          return (
            <div key={from} className="rounded-rectangles bg-white/30 p-2 sm:p-3 dark:bg-white/5">
              <div
                className="grid grid-cols-[repeat(var(--quarters),minmax(0,1fr))] overflow-hidden rounded-lg"
                style={{ "--quarters": months.length * 4 } as CSSProperties}
              >
                {bands.map(({ key, span, fill }, index) => (
                  <div
                    // biome-ignore lint/suspicious/noArrayIndexKey: the bands never change
                    key={index}
                    style={{ gridColumn: `span ${span}` }}
                    className={cn(
                      "typo-label-small flex h-8 items-center justify-center px-1 text-center uppercase",
                      fill ? FILL_CLASSES[fill] : "bg-white/40 text-text-primary dark:bg-white/5"
                    )}
                  >
                    {t(`bands.${key}`)}
                  </div>
                ))}
              </div>
              <div
                className="mt-2 grid divide-x divide-grey/40"
                style={{ gridTemplateColumns: `repeat(${months.length}, minmax(0, 1fr))` }}
              >
                {months.map((month) => (
                  <h3
                    key={month.key}
                    className="typo-label-tiny flex h-8 items-center justify-center px-0.5 text-center text-text-primary uppercase"
                  >
                    {format.dateTime(parseDate(`${month.key}-01`), { month: "long", year: "numeric" })}
                  </h3>
                ))}
              </div>
              <div
                className="mt-1 grid gap-x-2"
                style={{ gridTemplateColumns: `repeat(${months.length}, minmax(0, 1fr))` }}
              >
                {months.map((month) => (
                  <MonthColumn key={month.key} month={month} eventsByDay={eventsByDay} />
                ))}
              </div>
            </div>
          )
        })}
      </div>
      {events !== undefined && !hasEvents && (
        <p className="mt-4 px-1 text-sm text-text-secondary">
          {t(events === null ? "events.unavailable" : "events.empty")}
        </p>
      )}
      <h2 className="typo-title-large mt-6 px-1 text-text-primary uppercase">{t("legend.title")}</h2>
      <ul className="typo-label-small mt-3 flex flex-wrap items-center gap-x-5 gap-y-2.5 px-1 text-text-primary uppercase">
        {LEGEND.map(({ key, swatch }) => (
          <li key={key} className="flex items-center gap-2">
            <span aria-hidden className={cn("h-4 w-3.5 rounded-md ring-1 ring-grey/50 ring-inset", swatch)} />
            {t(`legend.${key}`)}
          </li>
        ))}
        {hasEvents && (
          <li className="flex items-center gap-2">
            <span aria-hidden className="h-4 w-3.5 shrink-0 rounded-full bg-blue-secondary" />
            {t("events.legend")}
          </li>
        )}
      </ul>
      <dl className="typo-body-small mt-4 flex flex-col gap-1 px-1 text-text-secondary uppercase">
        <div className="flex gap-3">
          <dt className="shrink-0">{t("sites.territorial")}</dt>
          <dd>= {t("notes.territorial")}</dd>
        </div>
        <div className="flex gap-3">
          <dt className="shrink-0">{t("sites.milan")}</dt>
          <dd>= {t("notes.milan")}</dd>
        </div>
      </dl>
    </Glass>
  )
}
