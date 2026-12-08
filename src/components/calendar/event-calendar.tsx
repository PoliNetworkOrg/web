import { useState } from "react"
import { FiChevronLeft, FiChevronRight, FiMapPin } from "react-icons/fi"
import { useFormatter, useLocale, useTranslations } from "use-intl"
import { Glass } from "@/components/glass"
import { Image } from "@/components/image"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTrigger } from "@/components/ui/dialog"
import { TIME_ZONE } from "@/i18n"
import { inLocale, localized } from "@/i18n/localized"
import type { UpcomingEvent } from "@/lib/association-events"
import { calendarMonth, groupCalendarEvents } from "@/lib/event-calendar"
import { cn } from "@/lib/utils"
import { parseDate } from "./data"
import { FILL_CLASSES } from "./styles"

const MONTHS_PER_VIEW = 6
const CELL = "flex h-7 w-full min-w-0 items-center gap-1 overflow-hidden rounded-md px-1.5 text-left text-xs sm:px-2"

function EventDetails({ event }: { event: UpcomingEvent }) {
  const t = useTranslations("calendario.events")
  const format = useFormatter()
  const locale = useLocale()
  const place = [
    event.online ? t("online") : event.venue,
    event.campus && inLocale(event.campus.nameIt, event.campus.nameEn, locale),
  ]
    .filter(Boolean)
    .join(" · ")
  const description = localized(event, "description", locale)
  const start = new Date(event.startsAt)
  const end = event.endsAt ? new Date(event.endsAt) : null

  return (
    <li className="grid grid-cols-5 overflow-hidden rounded-rectangles border border-white/60 bg-white/60">
      {event.poster && (
        <div className="relative col-span-2">
          <Image src={event.poster} alt="" fill className="object-cover" referrerPolicy="no-referrer" />
        </div>
      )}
      <div className={cn("wrap-break-word min-w-0 space-y-1 p-4", event.poster ? "col-span-3" : "col-span-full")}>
        <p className="text-sm text-text-secondary">
          <time dateTime={event.startsAt}>{format.dateTime(start, { hour: "2-digit", minute: "2-digit" })}</time>
          {end && (
            <>
              {" – "}
              <time dateTime={event.endsAt ?? undefined}>
                {format.dateTime(end, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
              </time>
            </>
          )}
        </p>
        <h3 className="typo-title-small">
          {event.link ? (
            <a
              className="text-blue-secondary underline underline-offset-4"
              href={event.link}
              target="_blank"
              rel="noopener noreferrer"
            >
              {event.title}
            </a>
          ) : (
            event.title
          )}
        </h3>
        <p className="text-sm text-text-secondary">{event.associationName}</p>
        <p className="flex items-center gap-1.5 text-sm text-text-secondary">
          <FiMapPin aria-hidden className="shrink-0" />
          {place || t("placeTbd")}
        </p>
        {description && <p className="whitespace-pre-line pt-1 text-sm">{description}</p>}
      </div>
    </li>
  )
}

function CalendarDay({ date, events }: { date: Date; events?: UpcomingEvent[] }) {
  const t = useTranslations("calendario.events")
  const format = useFormatter()
  const number = date.getUTCDate()
  const weekday = format.dateTime(date, { weekday: "short" })
  const first = events?.[0]

  if (!events || !first) {
    return (
      <li className={cn(CELL, FILL_CLASSES.lesson, "text-text-secondary")}>
        <span className="shrink-0 tabular-nums">{number}</span>
        <span className="truncate uppercase opacity-70">{weekday}</span>
      </li>
    )
  }

  const label = format.dateTime(date, { dateStyle: "full" })
  const count = t("count", { count: events.length })

  return (
    <li className="min-w-0">
      <Dialog>
        <DialogTrigger asChild>
          <button
            type="button"
            aria-label={t("openDay", { date: label, count })}
            className={cn(
              CELL,
              FILL_CLASSES.activity,
              "font-medium hover:bg-sky-300/80 focus-visible:outline-2 focus-visible:outline-blue-secondary"
            )}
          >
            <span className="shrink-0 tabular-nums">{number}</span>
            <span className="hidden shrink-0 uppercase sm:inline">{weekday}</span>
            <span className="ml-auto hidden truncate text-right text-[11px] lg:inline">{first.title}</span>
            <span className="ml-auto shrink-0 rounded-full bg-white/70 px-1.5 text-[10px] text-text-primary leading-4 lg:ml-0 dark:bg-white/10">
              {events.length}
            </span>
          </button>
        </DialogTrigger>
        <DialogContent className="max-w-lg">
          <DialogHeader title={label}>
            <DialogDescription className="text-center">{count}</DialogDescription>
          </DialogHeader>
          <ul className="grid gap-3">
            {events.map((event) => (
              <EventDetails key={event.id} event={event} />
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </li>
  )
}

export function EventCalendar({ month, events }: { month: string; events: UpcomingEvent[] | null }) {
  const [offset, setOffset] = useState(0)
  const t = useTranslations("calendario.events")
  const format = useFormatter()
  const anchor = parseDate(`${month}-01`)

  if (!events) {
    return <p className="py-8 text-center text-text-secondary">{t("unavailable")}</p>
  }

  const byDay = groupCalendarEvents(events, TIME_ZONE)
  const firstMonth = calendarMonth(anchor, offset)
  const nextMonth = calendarMonth(anchor, offset + MONTHS_PER_VIEW)
  const firstKey = firstMonth.toISOString().slice(0, 10)
  const nextKey = nextMonth.toISOString().slice(0, 10)
  const monthLabel = (index: number) =>
    format.dateTime(calendarMonth(anchor, index), { month: "long", year: "numeric" })
  const days = [...byDay.keys()]
  const hasEventsInView = days.some((key) => key >= firstKey && key < nextKey)

  return (
    <Glass className="mx-auto w-full max-w-300 overflow-hidden rounded-rectangles border-white/50 bg-background-blur p-3 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="typo-title-large" aria-live="polite">
          {t("range", { start: monthLabel(offset), end: monthLabel(offset + MONTHS_PER_VIEW - 1) })}
        </h2>
        <div className="flex shrink-0 gap-1.5">
          <Button
            type="button"
            variant="glass"
            size="icon"
            disabled={offset === 0}
            onClick={() => setOffset(offset - MONTHS_PER_VIEW)}
            aria-label={t("previous")}
          >
            <FiChevronLeft aria-hidden />
          </Button>
          <Button
            type="button"
            variant="glass"
            size="icon"
            disabled={!days.some((key) => key >= nextKey)}
            onClick={() => setOffset(offset + MONTHS_PER_VIEW)}
            aria-label={t("next")}
          >
            <FiChevronRight aria-hidden />
          </Button>
        </div>
      </div>
      {!hasEventsInView && <p className="mb-4 text-sm text-text-secondary">{t("empty")}</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {[offset, offset + 3].map((first) => (
          <div
            key={first}
            className="grid grid-cols-3 gap-x-1.5 rounded-rectangles bg-white/30 p-2 sm:gap-x-2 sm:p-3 dark:bg-white/5"
          >
            {[first, first + 1, first + 2].map((index) => {
              const length = calendarMonth(anchor, index + 1, 0).getUTCDate()
              return (
                <div className="min-w-0" key={index}>
                  <h3 className="typo-label-tiny mb-2 flex min-h-8 items-center justify-center text-center uppercase">
                    {monthLabel(index)}
                  </h3>
                  <ol
                    aria-label={monthLabel(index)}
                    className="grid grid-rows-[repeat(31,minmax(1.75rem,1fr))] gap-y-0.75"
                  >
                    {Array.from({ length }, (_, i) => {
                      const date = calendarMonth(anchor, index, i + 1)
                      const key = date.toISOString().slice(0, 10)
                      return <CalendarDay key={key} date={date} events={byDay.get(key)} />
                    })}
                  </ol>
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </Glass>
  )
}
