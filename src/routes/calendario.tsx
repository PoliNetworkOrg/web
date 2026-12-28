import { createFileRoute } from "@tanstack/react-router"
import { useFormatter, useTranslations } from "use-intl"
import { Calendar } from "@/components/calendar/board"
import { KEY_DATES, parseDate } from "@/components/calendar/data"
import { Downloads } from "@/components/calendar/downloads"
import { CONTAINER, CONTENT_HERO, CONTENT_MAIN } from "@/components/layout/page"
import { Hero } from "@/components/ui/hero"
import { translate } from "@/i18n"
import { pageMeta, STATIC_PAGE_HEADERS } from "@/lib/seo"
import { cn } from "@/lib/utils"

export const Route = createFileRoute("/calendario")({
  head: ({ match }) => {
    const t = translate(match.context, "calendario")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  headers: () => STATIC_PAGE_HEADERS,
  component: CalendarPage,
})

function CalendarPage() {
  const t = useTranslations("calendario")

  return (
    <main className={CONTENT_MAIN}>
      <section className={cn(CONTAINER, CONTENT_HERO)}>
        <Hero title={t("hero.title")} description={t("hero.description")} />
      </section>
      {/* Wider than the other pages' column: the PDF is a wide board of thirteen months side by side */}
      <section className="mx-auto w-full max-w-450 pr-[max(0.75rem,env(safe-area-inset-right))] pl-[max(0.75rem,env(safe-area-inset-left))] sm:pr-[max(1.5rem,env(safe-area-inset-right))] sm:pl-[max(1.5rem,env(safe-area-inset-left))]">
        <Downloads />
        <KeyDates />
        <Calendar />
      </section>
    </main>
  )
}

const DATE_GROUPS = ["exams", "midterms", "vacations", "holidays"] as const
const DATE_FORMAT = { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" } as const

function KeyDates() {
  const t = useTranslations("calendario.keyDates")
  const format = useFormatter()
  return (
    <section className="mx-auto my-6 max-w-5xl" aria-labelledby="calendar-key-dates">
      <h2 id="calendar-key-dates" className="typo-title-large mb-4">
        {t("title")}
      </h2>
      <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {DATE_GROUPS.map((group) => (
          <div key={group}>
            <dt className="typo-title-medium">{t(group)}</dt>
            <dd>
              <ul className="typo-body-medium mt-2 space-y-1">
                {KEY_DATES[group].map(([start, end]) => (
                  <li key={start}>
                    {start === end ? (
                      <time dateTime={start}>{format.dateTime(parseDate(start), DATE_FORMAT)}</time>
                    ) : (
                      format.dateTimeRange(parseDate(start), parseDate(end), DATE_FORMAT)
                    )}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
