import { FiArrowRight, FiChevronLeft, FiChevronRight } from "react-icons/fi"
import { useFormatter, useTranslations } from "use-intl"
import { parseDate } from "@/components/calendar/data"
import { Glass } from "@/components/glass"
import { Button } from "@/components/ui/button"
import type { UpcomingEvent } from "@/lib/association-events"
import { monthGridDays, shiftEventMonth } from "@/lib/event-schedule"
import { cn } from "@/lib/utils"
import { EventCard } from "./event-card"

const WEEKDAYS = monthGridDays("2026-01").slice(0, 7)

export function EventAgenda({
  byDay,
  today,
  selectedDay,
  onSelect,
}: {
  byDay: Map<string, UpcomingEvent[]>
  today: string
  selectedDay: string
  onSelect: (date: string) => void
}) {
  const t = useTranslations("eventi.agenda")
  const format = useFormatter()
  const month = selectedDay.slice(0, 7)
  const days = [...byDay.keys()]
  const firstMonth = (days[0] && days[0] < today ? days[0] : today).slice(0, 7)
  const lastMonth = (days.at(-1) ?? today).slice(0, 7)
  const monthLabel = format.dateTime(parseDate(`${month}-01`), { month: "long", year: "numeric" })
  const dayLabel = format.dateTime(parseDate(selectedDay), { weekday: "long", day: "numeric", month: "long" })
  const dayEvents = byDay.get(selectedDay) ?? []
  const next = days.find((date) => date > selectedDay)

  function moveMonth(delta: number) {
    const nextMonth = shiftEventMonth(month, delta)
    onSelect(days.find((date) => date.startsWith(nextMonth)) ?? `${nextMonth}-01`)
  }

  return (
    <div className="mx-auto grid max-w-300 items-start gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10">
      <Glass className="min-w-0 rounded-rectangles border-white/60 bg-background-blur p-3 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="typo-title-large capitalize" aria-live="polite">
            {monthLabel}
          </h2>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="glass"
              size="icon"
              className="size-11"
              aria-label={t("previous")}
              onClick={() => moveMonth(-1)}
              disabled={month <= firstMonth}
            >
              <FiChevronLeft aria-hidden />
            </Button>
            <Button
              type="button"
              variant="glass"
              size="icon"
              className="size-11"
              aria-label={t("next")}
              onClick={() => moveMonth(1)}
              disabled={month >= lastMonth}
            >
              <FiChevronRight aria-hidden />
            </Button>
          </div>
        </div>
        <div aria-hidden className="typo-label-small mb-1 grid grid-cols-7 text-center text-text-secondary uppercase">
          {WEEKDAYS.map((date) => (
            <span key={date.getUTCDay()}>{format.dateTime(date, { weekday: "short" })}</span>
          ))}
        </div>
        <fieldset className="grid min-w-0 grid-cols-7 gap-1" aria-label={monthLabel}>
          {monthGridDays(month).map((date) => {
            const key = date.toISOString().slice(0, 10)
            if (!key.startsWith(month)) return <span key={key} aria-hidden />
            const count = byDay.get(key)?.length ?? 0
            const label = format.dateTime(date, { dateStyle: "long" })
            const selected = key === selectedDay
            return (
              <button
                type="button"
                key={key}
                aria-current={key === today ? "date" : undefined}
                aria-pressed={selected}
                aria-label={count ? t("dayWithEvents", { date: label, count }) : label}
                onClick={() => onSelect(key)}
                className={cn(
                  "relative flex min-h-12 touch-manipulation items-center justify-center rounded-images border border-transparent tabular-nums outline-none hover:bg-white/60 focus-visible:ring-2 focus-visible:ring-blue-secondary dark:hover:bg-white/10",
                  selected && "border-blue-secondary bg-blue-tertiary-blur font-semibold",
                  !selected && count > 0 && "bg-blue-tertiary-blur/50"
                )}
              >
                <span>{format.number(date.getUTCDate())}</span>
                {count > 0 && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute top-0 right-0 flex h-4 min-w-4 items-center justify-center rounded-tr-[9px] rounded-bl-[8px] bg-blue-tertiary-blur px-1 font-semibold text-[10px] text-text-primary leading-none"
                  >
                    {format.number(count)}
                  </span>
                )}
              </button>
            )
          })}
        </fieldset>
      </Glass>
      <section className="min-w-0" aria-labelledby="event-agenda-day">
        <h2 id="event-agenda-day" className="typo-headline-small mb-4 capitalize" aria-live="polite">
          {dayLabel}
        </h2>
        {dayEvents.length ? (
          <ul className="grid gap-3">
            {dayEvents.map((event) => (
              <li key={event.id}>
                <EventCard event={event} compact />
              </li>
            ))}
          </ul>
        ) : (
          <Glass className="rounded-rectangles border-white/60 bg-background-blur p-5 text-text-secondary">
            {t("emptyDay")}
          </Glass>
        )}
        {next && (
          <Button type="button" variant="glass" className="mt-4 h-11" onClick={() => onSelect(next)}>
            {t("nextEventDay")} <FiArrowRight aria-hidden />
          </Button>
        )}
      </section>
    </div>
  )
}
