import type { ReactNode } from "react"
import { FiMapPin } from "react-icons/fi"
import { useFormatter, useLocale, useTranslations } from "use-intl"
import { Image } from "@/components/image"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTrigger } from "@/components/ui/dialog"
import { inLocale, localized } from "@/i18n/localized"
import type { UpcomingEvent } from "@/lib/association-events"
import { cn } from "@/lib/utils"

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

export function EventDay({ date, events, children }: { date: Date; events: UpcomingEvent[]; children: ReactNode }) {
  const t = useTranslations("calendario.events")
  const format = useFormatter()
  const label = format.dateTime(date, { dateStyle: "full" })
  const count = t("count", { count: events.length })

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label={t("openDay", { date: label, count })}
          className="relative flex h-full w-full min-w-0 items-center rounded-md text-left uppercase hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-secondary focus-visible:ring-inset"
        >
          {children}
          <span
            aria-hidden
            className="relative mr-1 ml-auto shrink-0 rounded-full bg-blue-secondary px-1 text-[9px] text-white leading-3"
          >
            {format.number(events.length)}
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
  )
}
