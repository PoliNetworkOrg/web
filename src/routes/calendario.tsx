import { createFileRoute } from "@tanstack/react-router"
import { useTranslations } from "use-intl"
import { Calendar } from "@/components/calendar/board"
import { Downloads } from "@/components/calendar/downloads"
import { EventCalendar } from "@/components/calendar/event-calendar"
import { CONTAINER, CONTENT_HERO, CONTENT_MAIN } from "@/components/layout/page"
import TabsNavigation from "@/components/tabs"
import { Tabs } from "@/components/tabs/tabs"
import { TabsContent } from "@/components/tabs/tabs-content"
import { Hero } from "@/components/ui/hero"
import { translate } from "@/i18n"
import { DYNAMIC_PAGE_HEADERS, pageMeta } from "@/lib/seo"
import { cn } from "@/lib/utils"
import { fetchEventCalendar } from "@/queries/functions"

export const Route = createFileRoute("/calendario")({
  validateSearch: (search): { vista?: "eventi" } => (search.vista === "eventi" ? { vista: "eventi" } : {}),
  loaderDeps: ({ search }) => ({ showEvents: search.vista === "eventi" }),
  loader: ({ deps }) => (deps.showEvents ? fetchEventCalendar() : null),
  head: ({ match, loaderData }) => {
    const t = translate(match.context, "calendario")
    return {
      meta: pageMeta({
        title: t(loaderData ? "events.title" : "meta.title"),
        description: t(loaderData ? "events.description" : "meta.description"),
      }),
    }
  },
  // Both views share a pathname, so neither can use the static page cache.
  headers: () => DYNAMIC_PAGE_HEADERS,
  component: CalendarPage,
})

function CalendarPage() {
  const t = useTranslations("calendario")
  const navigate = Route.useNavigate()
  const { vista } = Route.useSearch()
  const calendar = Route.useLoaderData()

  return (
    <main className={CONTENT_MAIN}>
      <section className={cn(CONTAINER, CONTENT_HERO)}>
        <Hero title={t("hero.title")} description={t(vista === "eventi" ? "events.title" : "hero.description")} />
      </section>
      <section id="viste-calendario" className="mx-auto w-full max-w-450 scroll-mt-24 px-3 sm:px-6">
        <Tabs
          value={vista === "eventi" ? "events" : "academic"}
          onValueChange={(value) => {
            void navigate({ search: value === "events" ? { vista: "eventi" } : {}, resetScroll: false })
          }}
          className="items-center gap-6"
        >
          <TabsNavigation
            aria-label={t("views.label")}
            items={[
              { value: "academic", label: t("views.academic") },
              { value: "events", label: t("views.events") },
            ]}
          />
          <TabsContent value="academic" className="w-full">
            <Downloads />
            <Calendar />
          </TabsContent>
          <TabsContent value="events" className="w-full">
            {calendar && <EventCalendar key={calendar.month} month={calendar.month} events={calendar.events} />}
          </TabsContent>
        </Tabs>
      </section>
    </main>
  )
}
