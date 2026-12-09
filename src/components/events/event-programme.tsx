import { useRef, useState } from "react"
import { FiX } from "react-icons/fi"
import { useFormatter, useTranslations } from "use-intl"
import { parseDate } from "@/components/calendar/data"
import { EMPTY_STATE } from "@/components/layout/page"
import { Button } from "@/components/ui/button"
import { TIME_ZONE } from "@/i18n"
import type { UpcomingEvent } from "@/lib/association-events"
import { groupEventsByDay } from "@/lib/event-schedule"
import { EventAgenda } from "./agenda"
import { EventCard } from "./event-card"

export function EventProgramme({ events, today }: { events: UpcomingEvent[] | null; today: string }) {
  const format = useFormatter()
  const t = useTranslations("eventi")
  const byDay = groupEventsByDay(events ?? [], TIME_ZONE)
  const [day, setDay] = useState<string | null>(null)
  const listHeading = useRef<HTMLHeadingElement>(null)
  const selectedDay = day && byDay.has(day) ? day : null
  const filterDate = selectedDay ? format.dateTime(parseDate(selectedDay), { dateStyle: "long" }) : null

  if (!byDay.size) {
    return <p className={EMPTY_STATE}>{t(events === null ? "unavailable" : "empty")}</p>
  }

  return (
    <div className="mx-auto grid max-w-260 gap-10 sm:gap-12">
      <EventAgenda
        byDay={byDay}
        today={today}
        selectedDay={selectedDay}
        onSelect={(next) => setDay((previous) => (previous === next ? null : next))}
      />
      <section id="event-list" aria-labelledby="event-list-title">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 id="event-list-title" ref={listHeading} tabIndex={-1} className="typo-headline-small">
            {t("listTitle")}
          </h2>
          {filterDate && (
            <Button
              type="button"
              variant="glass"
              className="h-11 max-w-full whitespace-normal text-left"
              aria-label={t("agenda.clearDate", { date: filterDate })}
              onClick={() => {
                setDay(null)
                listHeading.current?.focus({ preventScroll: true })
              }}
            >
              {filterDate}
              <FiX aria-hidden />
            </Button>
          )}
        </div>
        <output className="sr-only">
          {filterDate ? t("agenda.filteredDate", { date: filterDate }) : t("agenda.allEvents")}
        </output>
        <div className="grid gap-8 sm:gap-10">
          {[...byDay]
            .filter(([key]) => !selectedDay || key === selectedDay)
            .map(([key, dayEvents]) => {
              const date = parseDate(key)
              return (
                <section
                  key={key}
                  className="grid items-start gap-3 sm:grid-cols-[7rem_minmax(0,1fr)]"
                  aria-labelledby={`events-${key}`}
                >
                  <h2
                    id={`events-${key}`}
                    className="flex items-baseline gap-2 sm:flex-col sm:gap-1"
                    aria-label={format.dateTime(date, { dateStyle: "long" })}
                  >
                    <span className="typo-headline-small tabular-nums">
                      {format.dateTime(date, { day: "numeric" })}
                    </span>
                    <span className="typo-label-medium text-text-secondary capitalize">
                      {t("dateLabel", {
                        weekday: format.dateTime(date, { weekday: "short" }),
                        month: format.dateTime(date, { month: "long" }),
                      })}
                    </span>
                  </h2>
                  <ul className="grid min-w-0 gap-3">
                    {dayEvents.map((event) => (
                      <li key={event.id}>
                        <EventCard event={event} />
                      </li>
                    ))}
                  </ul>
                </section>
              )
            })}
        </div>
      </section>
    </div>
  )
}
