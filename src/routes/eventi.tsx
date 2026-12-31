import { createFileRoute } from "@tanstack/react-router"
import { useTranslations } from "use-intl"
import { EventProgramme } from "@/components/events/event-programme"
import { CONTAINER, CONTENT_MAIN, PAGE_HERO_TOP } from "@/components/layout/page"
import { Hero } from "@/components/ui/hero"
import { translate } from "@/i18n"
import { DYNAMIC_PAGE_HEADERS, pageMeta } from "@/lib/seo"
import { fetchEventsPage } from "@/queries/functions"

export const Route = createFileRoute("/eventi")({
  loader: () => fetchEventsPage(),
  // Built from what the backend and the clock say now: a page preloaded a moment ago is asked for again when it opens
  preloadStaleTime: 0,
  head: ({ match }) => {
    const t = translate(match.context, "eventi")
    return { meta: pageMeta({ title: t("title"), description: t("description") }) }
  },
  headers: () => DYNAMIC_PAGE_HEADERS,
  component: EventsPage,
})

function EventsPage() {
  const t = useTranslations("eventi")
  const { events, today, now } = Route.useLoaderData()

  return (
    <main className={CONTENT_MAIN}>
      <section className={`${CONTAINER} ${PAGE_HERO_TOP} pb-10 md:pb-14`}>
        <Hero title={t("title")} description={t("description")} />
      </section>
      <section id="programma" className={`${CONTAINER} scroll-mt-36`} aria-label={t("title")}>
        <EventProgramme key={today} events={events} today={today} now={now} />
      </section>
    </main>
  )
}
