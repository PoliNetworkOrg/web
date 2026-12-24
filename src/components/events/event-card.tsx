import { FiArrowUpRight, FiMapPin } from "react-icons/fi"
import { useFormatter, useLocale, useTranslations } from "use-intl"
import { Glass } from "@/components/glass"
import { Image } from "@/components/image"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTrigger } from "@/components/ui/dialog"
import { TIME_ZONE } from "@/i18n"
import { inLocale, localized } from "@/i18n/localized"
import type { UpcomingEvent } from "@/lib/association-events"
import { calendarDayKey, hasStarted, spansDays } from "@/lib/event-schedule"
import { cn } from "@/lib/utils"

const DAY_AND_TIME = { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" } as const

/** `today` and `now` come from the server, so the card reads the same before and after hydration. */
export function EventCard({ event, today, now }: { event: UpcomingEvent; today: string; now: string }) {
  const t = useTranslations("eventi.card")
  const format = useFormatter()
  const locale = useLocale()
  const description = localized(event, "description", locale)
  const cancelled = event.status === "cancelled"
  const organizers = [
    event.associationName,
    event.coOrganizers.length > 0 && t("with", { names: event.coOrganizers.map((co) => co.name).join(", ") }),
  ]
    .filter(Boolean)
    .join(" ")
  const ongoing = !cancelled && hasStarted(event, now)
  const multiDay = spansDays(event, TIME_ZONE)
  const start = new Date(event.startsAt)
  // Listed under its day, a card shows the time only; one listed under a later day than it started on shows the dates.
  const when =
    multiDay && event.endsAt
      ? format.dateTimeRange(start, new Date(event.endsAt), DAY_AND_TIME)
      : calendarDayKey(TIME_ZONE)(start) < today
        ? format.dateTime(start, DAY_AND_TIME)
        : format.dateTime(start, { hour: "2-digit", minute: "2-digit" })
  const place = [
    event.online && t("online"),
    event.venue,
    event.campus && inLocale(event.campus.nameIt, event.campus.nameEn, locale),
  ]
    .filter(Boolean)
    .join(" · ")
  const metadata = (
    <>
      <p className="typo-label-medium text-text-secondary">
        <time dateTime={event.startsAt} className="tabular-nums">
          {when}
        </time>
        {" · "}
        {organizers}
      </p>
      <p className="typo-body-small flex items-start gap-1.5 text-text-secondary">
        <FiMapPin aria-hidden className="mt-0.5 size-4 shrink-0" />
        {place || t("placeTbd")}
      </p>
    </>
  )

  return (
    <Glass
      className={cn(
        "min-w-0 overflow-hidden rounded-rectangles border-white/60 bg-background-blur p-0",
        event.poster && "sm:grid sm:grid-cols-[minmax(0,1.35fr)_minmax(0,3fr)]"
      )}
    >
      {event.poster && (
        <div className="relative min-h-32 overflow-hidden sm:min-h-full">
          <Image src={event.poster} alt="" fill className="object-cover" referrerPolicy="no-referrer" />
        </div>
      )}
      <div className="wrap-break-word min-w-0 space-y-2.5 p-5 sm:p-6">
        {cancelled && <Badge>{t("cancelled")}</Badge>}
        {ongoing && <Badge>{t("ongoing")}</Badge>}
        <h4 className={cn("typo-title-large text-balance", cancelled && "text-text-secondary line-through")}>
          {event.title}
        </h4>
        {metadata}
        {description && <p className="typo-body-medium line-clamp-2 max-w-[62ch]">{description}</p>}
        <Dialog>
          <DialogTrigger asChild>
            <Button type="button" variant="glass" className="h-11" aria-label={t("detailsFor", { title: event.title })}>
              {t("details")} <FiArrowUpRight aria-hidden className="nudge-out" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-xl">
            <DialogHeader title={event.title} />
            {cancelled && <Badge className="self-start">{t("cancelled")}</Badge>}
            {ongoing && <Badge className="self-start">{t("ongoing")}</Badge>}
            {event.poster && (
              <div className="relative aspect-video overflow-hidden rounded-rectangles">
                <Image src={event.poster} alt="" fill className="object-contain" referrerPolicy="no-referrer" />
              </div>
            )}
            <div className="space-y-2">{metadata}</div>
            {event.endsAt && (
              <p className="typo-body-small text-text-secondary">
                {t("endsAt", { date: format.dateTime(new Date(event.endsAt), DAY_AND_TIME) })}
              </p>
            )}
            <DialogDescription className={description ? "typo-body-medium whitespace-pre-line" : "sr-only"}>
              {description || t("detailsFor", { title: event.title })}
            </DialogDescription>
            {event.link && (
              <Button asChild variant="glass" className="min-h-11 self-start">
                <a href={event.link} target="_blank" rel="noopener noreferrer">
                  {t("eventLink")} <FiArrowUpRight aria-hidden className="nudge-out" />
                </a>
              </Button>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </Glass>
  )
}
