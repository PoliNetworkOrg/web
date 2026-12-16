import { useRef, useState } from "react"
import { FiCalendar, FiCloudOff, FiX } from "react-icons/fi"
import { useFormatter, useTranslations } from "use-intl"
import { parseDate } from "@/components/calendar/data"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"
import { TIME_ZONE } from "@/i18n"
import type { UpcomingEvent } from "@/lib/association-events"
import { eventsOnDays, groupEventsByDay } from "@/lib/event-schedule"
import { EventAgenda } from "./agenda"
import { EventCard } from "./event-card"

/**
 * The calendar and the list of events. The list shows each event once, under the first day it is on from today; the
 * calendar marks every day an event takes place on, and choosing a day lists all of that day's events.
 */
export function EventProgramme({ events, today, now }: { events: UpcomingEvent[] | null; today: string; now: string }) {
  const format = useFormatter()
  const t = useTranslations("eventi")
  const byDay = groupEventsByDay(events ?? [], TIME_ZONE, today)
  const onDays = eventsOnDays(events ?? [], TIME_ZONE, today)
  const [day, setDay] = useState<string | null>(null)
  const listHeading = useRef<HTMLHeadingElement>(null)
  const selectedDay = day && onDays.has(day) ? day : null
  const listed = selectedDay ? [[selectedDay, onDays.get(selectedDay) ?? []] as const] : [...byDay]
  const filterDate = selectedDay ? format.dateTime(parseDate(selectedDay), { dateStyle: "long" }) : null

  if (!byDay.size) {
    return (
      <EmptyState icon={events === null ? FiCloudOff : FiCalendar}>
        {t(events === null ? "unavailable" : "empty")}
      </EmptyState>
    )
  }

  return (
    <div className="mx-auto grid max-w-260 gap-10 sm:gap-12">
      <EventAgenda
        byDay={onDays}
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
          {listed.map(([key, dayEvents]) => {
            const date = parseDate(key)
            return (
              <section
                key={key}
                className="grid items-start gap-3 sm:grid-cols-[7rem_minmax(0,1fr)]"
                aria-labelledby={`events-${key}`}
              >
                <h3
                  id={`events-${key}`}
                  className="flex items-baseline gap-2 sm:flex-col sm:gap-1"
                  aria-label={format.dateTime(date, { dateStyle: "long" })}
                >
                  <span className="typo-headline-small tabular-nums">{format.dateTime(date, { day: "numeric" })}</span>
                  <span className="typo-label-medium text-text-secondary capitalize">
                    {t("dateLabel", {
                      weekday: format.dateTime(date, { weekday: "short" }),
                      month: format.dateTime(date, { month: "long" }),
                    })}
                  </span>
                </h3>
                <ul className="grid min-w-0 gap-3">
                  {dayEvents.map((event) => (
                    <li key={event.id}>
                      <EventCard event={event} today={today} now={now} />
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
