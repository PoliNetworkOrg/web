import { createFileRoute } from "@tanstack/react-router"
import { useTranslations } from "use-intl"
import { Calendar } from "@/components/calendar/board"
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
        <Calendar />
      </section>
    </main>
  )
}
