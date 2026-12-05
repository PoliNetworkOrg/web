import { createFileRoute } from "@tanstack/react-router"
import { useTranslations } from "use-intl"
import { Highlights } from "@/components/calendar/highlights"
import { Months } from "@/components/calendar/months"
import { Sessions } from "@/components/calendar/sessions"
import { YearStrip } from "@/components/calendar/year-strip"
import {
  CONTAINER,
  CONTENT_HERO,
  CONTENT_MAIN,
  CONTENT_SECTIONS,
  SECTION_LEAD,
  SECTION_STACK,
  SECTION_TITLE,
} from "@/components/layout/page"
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

const sectionTitle = cn(SECTION_TITLE, "text-center")
const sectionLead = cn(SECTION_LEAD, "mx-auto max-w-200 text-center")

function Heading({ id, title, lead }: { id: string; title: string; lead: string }) {
  return (
    <div className="flex flex-col gap-6">
      <h2 id={id} className={sectionTitle}>
        {title}
      </h2>
      <p className={sectionLead}>{lead}</p>
    </div>
  )
}

function CalendarPage() {
  const t = useTranslations("calendario")

  return (
    <main className={CONTENT_MAIN}>
      <section className={cn(CONTAINER, CONTENT_HERO)}>
        <Hero title={t("meta.title")} description={t("meta.description")} />
      </section>

      <div className={CONTENT_SECTIONS}>
        {/* The exams first: it is what most people come for */}
        <section aria-labelledby="sessioni" className={SECTION_STACK}>
          <Heading id="sessioni" title={t("sessions.title")} lead={t("sessions.lead")} />
          <Sessions />
        </section>
        <section aria-labelledby="anno" className={SECTION_STACK}>
          <Heading id="anno" title={t("overview.title")} lead={t("overview.lead")} />
          <YearStrip />
        </section>
        <section aria-labelledby="date" className={SECTION_STACK}>
          <Heading id="date" title={t("highlights.title")} lead={t("highlights.lead")} />
          <Highlights />
        </section>
        <section aria-labelledby="giorni" className={SECTION_STACK}>
          <Heading id="giorni" title={t("days.title")} lead={t("days.lead")} />
          <Months />
          <p className="typo-body-medium mx-auto max-w-200 text-pretty text-center text-text-secondary">
            {t("source")}
          </p>
        </section>
      </div>
    </main>
  )
}
