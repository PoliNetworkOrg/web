import { useState } from "react"
import { FiCalendar, FiList } from "react-icons/fi"
import { useFormatter, useTranslations } from "use-intl"
import { parseDate } from "@/components/calendar/data"
import { EMPTY_STATE } from "@/components/layout/page"
import TabsNavigation from "@/components/tabs"
import { Tabs } from "@/components/tabs/tabs"
import { TabsContent } from "@/components/tabs/tabs-content"
import { TIME_ZONE } from "@/i18n"
import type { UpcomingEvent } from "@/lib/association-events"
import { groupEventsByDay } from "@/lib/event-schedule"
import { EventAgenda } from "./agenda"
import { EventCard } from "./event-card"

export function EventViews({ events, today }: { events: UpcomingEvent[] | null; today: string }) {
  const format = useFormatter()
  const t = useTranslations("eventi")
  const byDay = groupEventsByDay(events ?? [], TIME_ZONE)
  const [day, setDay] = useState(() => byDay.keys().next().value ?? today)

  if (!byDay.size) {
    return <p className={EMPTY_STATE}>{t(events === null ? "unavailable" : "empty")}</p>
  }

  return (
    <Tabs defaultValue="cards" className="items-center gap-8">
      <TabsNavigation
        aria-label={t("views.label")}
        items={[
          { value: "cards", label: t("views.cards"), icon: FiList },
          { value: "agenda", label: t("views.agenda"), icon: FiCalendar },
        ]}
      />
      <TabsContent value="cards" className="w-full">
        <div className="mx-auto grid max-w-260 gap-8 sm:gap-10">
          {[...byDay].map(([key, dayEvents]) => {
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
                  <span className="typo-headline-small tabular-nums">{format.dateTime(date, { day: "numeric" })}</span>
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
      </TabsContent>
      <TabsContent value="agenda" className="w-full">
        <EventAgenda byDay={byDay} today={today} selectedDay={day} onSelect={setDay} />
      </TabsContent>
    </Tabs>
  )
}
