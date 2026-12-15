import { FiCalendar, FiMapPin } from "react-icons/fi"
import { useFormatter, useLocale, useTranslations } from "use-intl"
import { Image } from "@/components/image"
import { Badge } from "@/components/ui/badge"
import { Carousel, CarouselContent, CarouselDots, CarouselItem } from "@/components/ui/carousel"
import { TIME_ZONE } from "@/i18n"
import { localizePath } from "@/i18n/config"
import { inLocale, localized } from "@/i18n/localized"
import type { UpcomingEvent } from "@/lib/association-events"
import { hasStarted, spansDays } from "@/lib/event-schedule"
import { cn } from "@/lib/utils"

const WHEN = { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" } as const

/**
 * Approved events of the associations and of PoliNetwork, soonest first; an association's links to its profile below. Times read as
 * in Milan, on the server and in the browser alike (the time zone of the site's `IntlProvider`). `now` is the server's,
 * so an event in progress is marked the same before and after hydration.
 */
export function UpcomingEvents({ events, now }: { events: UpcomingEvent[]; now: string }) {
  const t = useTranslations("associazioni.events")
  const format = useFormatter()
  const locale = useLocale()

  return (
    <Carousel opts={{ align: "start" }} autoplay={false}>
      <CarouselContent>
        {events.map((event) => {
          const description = localized(event, "description", locale)
          const cancelled = event.status === "cancelled"
          const ongoing = !cancelled && hasStarted(event, now)
          const start = new Date(event.startsAt)
          const when =
            event.endsAt && spansDays(event, TIME_ZONE)
              ? format.dateTimeRange(start, new Date(event.endsAt), WHEN)
              : format.dateTime(start, WHEN)
          const place = [
            event.online && t("online"),
            event.venue,
            event.campus && inLocale(event.campus.nameIt, event.campus.nameEn, locale),
          ]
            .filter(Boolean)
            .join(" · ")
          return (
            <CarouselItem
              key={event.id}
              className={cn(events.length === 1 ? "basis-full" : "basis-[85%]", "md:basis-1/2 xl:basis-1/3")}
            >
              <div className="grid h-full grid-cols-5 overflow-hidden rounded-rectangles bg-white/60">
                {event.poster && (
                  <div className="relative col-span-2 bg-blue-secondary/5">
                    <Image src={event.poster} alt="" fill className="object-cover" referrerPolicy="no-referrer" />
                  </div>
                )}
                <div
                  className={cn(
                    "wrap-break-word flex min-w-0 flex-col gap-2 p-4 sm:p-5",
                    event.poster ? "col-span-3" : "col-span-full"
                  )}
                >
                  <span className="flex items-center gap-2 text-sm text-text-secondary">
                    <FiCalendar aria-hidden className="size-4 shrink-0" />
                    <time dateTime={event.startsAt}>{when}</time>
                  </span>
                  {cancelled && <Badge className="self-start">{t("cancelled")}</Badge>}
                  {ongoing && <Badge className="self-start">{t("ongoing")}</Badge>}
                  <span className={cn("typo-title-small text-text-primary", cancelled && "line-through")}>
                    {event.link ? (
                      <a
                        className="underline underline-offset-4"
                        href={event.link}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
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
                    {event.associationId === null ? (
                      // PoliNetwork's own event: there is no association profile to open.
                      <span>{event.associationName}</span>
                    ) : (
                      <a
                        className="underline underline-offset-4"
                        href={`${localizePath("/associazioni", locale)}?associazione=${event.associationId}#associazione-${event.associationId}`}
                      >
                        {event.associationName}
                      </a>
                    )}
                    {event.coOrganizers.length > 0 && (
                      <span>{t("with", { names: event.coOrganizers.map((co) => co.name).join(", ") })}</span>
                    )}
                  </span>
                </div>
              </div>
            </CarouselItem>
          )
        })}
      </CarouselContent>
      {events.length > 1 && (
        <div className={cn("mt-6 h-4", events.length === 2 && "md:hidden", events.length === 3 && "xl:hidden")}>
          <CarouselDots />
        </div>
      )}
    </Carousel>
  )
}
