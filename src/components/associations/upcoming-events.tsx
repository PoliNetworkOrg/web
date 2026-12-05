import { FiCalendar, FiMapPin } from "react-icons/fi"
import { useFormatter, useLocale, useTranslations } from "use-intl"
import { localizePath } from "@/i18n/config"
import { localized } from "@/i18n/localized"
import type { UpcomingEvent } from "@/lib/association-events"
import { nameIn } from "@/lib/association-registry"

/**
 * Approved events of the associations, soonest first; each links to its association's profile below. Times read as
 * in Milan, on the server and in the browser alike (the time zone of the site's `IntlProvider`).
 */
export function UpcomingEvents({ events }: { events: UpcomingEvent[] }) {
  const t = useTranslations("associazioni.events")
  const format = useFormatter()
  const locale = useLocale()

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {events.map((event) => {
        const description = localized(event, "description", locale)
        const place = [event.online ? t("online") : event.venue, event.campus && nameIn(event.campus, locale)]
          .filter(Boolean)
          .join(" · ")
        return (
          <li key={event.id} className="flex flex-col gap-2 rounded-rectangles bg-white/60 p-5">
            <span className="flex items-center gap-2 text-sm text-text-secondary">
              <FiCalendar aria-hidden className="size-4 shrink-0" />
              <time dateTime={event.startsAt}>
                {format.dateTime(new Date(event.startsAt), {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </time>
            </span>
            <span className="typo-title-small text-text-primary">
              {event.link ? (
                <a className="underline underline-offset-4" href={event.link} target="_blank" rel="noopener noreferrer">
                  {event.title}
                </a>
              ) : (
                event.title
              )}
            </span>
            {description && <p className="line-clamp-3 text-pretty">{description}</p>}
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-text-secondary">
              <span className="flex items-center gap-1">
                <FiMapPin aria-hidden className="size-4 shrink-0" />
                {place || t("placeTbd")}
              </span>
              {/* A full load, so the server opens the association: the site's `Link` takes no search parameters */}
              <a
                className="underline underline-offset-4"
                href={`${localizePath("/associazioni", locale)}?associazione=${event.associationId}#associazione-${event.associationId}`}
              >
                {event.associationName}
              </a>
            </span>
          </li>
        )
      })}
    </ul>
  )
}
