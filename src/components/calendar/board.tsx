import { LuGraduationCap } from "react-icons/lu"
import { useFormatter, useTranslations } from "use-intl"
import { Glass } from "@/components/glass"
import { cn } from "@/lib/utils"
import { buildMonths, type Day, type Month, parseDate } from "./data"
import { FILL_CLASSES, SATURDAY_CLASSES, TAIL_CLASSES } from "./styles"

const MONTHS = buildMonths()
const _ROWS = Array.from({ length: 31 }, (_, index) => index + 1)

/** The bands over the months, as the PDF lays them: quarters of a month's column */
const BANDS = [
  { key: "firstSemester", span: 16, fill: undefined },
  { key: "exams", span: 6, fill: "exam" },
  { key: "secondSemester", span: 14, fill: undefined },
  { key: "exams", span: 6, fill: "exam" },
  { key: "summerBreak", span: 5, fill: "vacation" },
  { key: "exams", span: 5, fill: "exam" },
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
  "relative flex whitespace-nowrap h-5.5 items-center overflow-hidden rounded-md text-[11px] uppercase leading-none"

function DayCell({ day, weekday }: { day: Day; weekday: string }) {
  const t = useTranslations("calendario")
  const saturday = day.weekday === 5 && day.fill !== "holiday"
  const text = `${day.day} ${weekday}`
  const label = day.label ? t(`labels.${day.label}`) : null
  const site = day.graduation ? t(`sites.${day.graduation}`) : null

  return (
    <li style={{ gridRow: day.day }} className={cn(CELL, FILL_CLASSES[day.fill])}>
      {saturday ? (
        <span className={cn("flex h-full items-center rounded-md px-2", SATURDAY_CLASSES)}>{text}</span>
      ) : (
        <span className="px-2">{text}</span>
      )}
      {day.tail && <span aria-hidden className={cn("absolute inset-y-0 right-0 w-[26%]", TAIL_CLASSES[day.tail])} />}
      {(label || site) && (
        <span
          className={cn(
            "relative ml-auto flex items-center gap-1 pr-1.5 text-[8px]",
            day.label === "jewish" ? "text-red" : "opacity-80"
          )}
        >
          {day.graduation && <LuGraduationCap aria-hidden className="size-2.5" />}
          {site ?? label}
        </span>
      )}
    </li>
  )
}

function MonthColumn({ month }: { month: Month }) {
  const format = useFormatter()
  return (
    <ol
      aria-label={format.dateTime(parseDate(`${month.key}-01`), { month: "long", year: "numeric" })}
      className="grid grid-rows-[repeat(31,minmax(0,1fr))] gap-y-0.75"
    >
      {month.days.map((day) => (
        <DayCell key={day.iso} day={day} weekday={format.dateTime(parseDate(day.iso), { weekday: "short" })} />
      ))}
    </ol>
  )
}

/**
 * The Politecnico's calendar as the PDF prints it: a band for semesters and exam sessions, the thirteen months side by
 * side with each day on its own line, then the legend. It scrolls sideways where the screen is narrower than the PDF.
 */
export function Calendar() {
  const t = useTranslations("calendario")
  const format = useFormatter()

  return (
    <Glass className="mx-auto w-full max-w-450 overflow-hidden rounded-rectangles border-white/50 bg-background-blur p-3 sm:p-5">
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[1560px]">
          <div className="grid grid-cols-52 gap-0">
            {BANDS.map(({ key, span, fill }, index) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: the bands never change
                key={index}
                style={{ gridColumn: `span ${span}` }}
                className={cn(
                  "typo-label-medium flex h-9 items-center justify-center text-center uppercase",
                  fill ? FILL_CLASSES[fill] : "text-text-primary"
                )}
              >
                {t(`bands.${key}`)}
              </div>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-13 divide-x divide-grey/40">
            {MONTHS.map((month) => (
              <h3
                key={month.key}
                className="typo-label-small flex h-8 items-center justify-center text-center text-text-primary uppercase"
              >
                {format.dateTime(parseDate(`${month.key}-01`), { month: "long", year: "numeric" })}
              </h3>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-13 gap-x-3 rounded-rectangles bg-white/30 p-3 dark:bg-white/5">
            {MONTHS.map((month) => (
              <MonthColumn key={month.key} month={month} />
            ))}
          </div>
          <ul className="typo-label-medium mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 px-2 text-text-primary uppercase">
            {LEGEND.map(({ key, swatch }) => (
              <li key={key} className="flex items-center gap-2">
                <span aria-hidden className={cn("h-5 w-4 rounded-md ring-1 ring-grey/50 ring-inset", swatch)} />
                {t(`legend.${key}`)}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <dl className="typo-body-medium mt-4 flex flex-col gap-1 px-2 text-text-secondary uppercase">
        <div className="flex gap-3">
          <dt>{t("sites.territorial")}</dt>
          <dd>= {t("notes.territorial")}</dd>
        </div>
        <div className="flex gap-3">
          <dt>{t("sites.milan")}</dt>
          <dd>= {t("notes.milan")}</dd>
        </div>
      </dl>
    </Glass>
  )
}
