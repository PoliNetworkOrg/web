import { createFileRoute } from "@tanstack/react-router"
import { useTranslations } from "use-intl"
import {
  CONTAINER,
  CONTENT_HERO,
  CONTENT_MAIN,
  CONTENT_SECTIONS,
  SECTION_LEAD,
  SECTION_STACK,
  SECTION_TITLE,
} from "@/components/layout/page"
import { Bodies } from "@/components/representatives/bodies"
import { DECREE_URL } from "@/components/representatives/constants"
import { Councils } from "@/components/representatives/councils"
import { AdminLegend } from "@/components/representatives/people"
import { Hero } from "@/components/ui/hero"
import { translate } from "@/i18n"
import { pageMeta, STATIC_PAGE_HEADERS } from "@/lib/seo"
import { cn } from "@/lib/utils"

export const Route = createFileRoute("/rappresentanti")({
  head: ({ match }) => {
    const t = translate(match.context, "rappresentanti")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  headers: () => STATIC_PAGE_HEADERS,
  component: RepresentativesPage,
})

const sectionTitle = cn(SECTION_TITLE, "text-center sm:text-start")
const sectionLead = cn(SECTION_LEAD, "max-w-200 text-center max-sm:mx-auto sm:text-start")

function RepresentativesPage() {
  const t = useTranslations("rappresentanti")

  return (
    <main className={CONTENT_MAIN}>
      <section className={cn(CONTAINER, CONTENT_HERO)}>
        <Hero title={t("meta.title")} description={t("meta.description")} />
      </section>

      <div className={CONTENT_SECTIONS}>
        <section aria-labelledby="organi" className={SECTION_STACK}>
          <div className="flex flex-col gap-6">
            {/* The title on the left, the legend of the logo marking our admins on its right; above it on phones */}
            <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 id="organi" className={sectionTitle}>
                {t("bodies.title")}
              </h2>
              <AdminLegend className="shrink-0 max-sm:justify-center" />
            </div>
            <p className={sectionLead}>{t("bodies.lead")}</p>
          </div>
          <Bodies />
        </section>
        <section aria-labelledby="consigli" className={SECTION_STACK}>
          <div className="flex flex-col gap-6">
            <h2 id="consigli" className={sectionTitle}>
              {t("councils.title")}
            </h2>
            <p className={sectionLead}>{t("councils.lead")}</p>
          </div>
          <Councils />
          {/* At the foot of the page: where every name above comes from */}
          <p className="typo-body-medium max-w-200 text-pretty text-text-secondary max-sm:text-center">
            {t.rich("source", {
              decree: (chunks) => (
                <a
                  href={DECREE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-sm text-blue-secondary underline decoration-1 underline-offset-4 outline-none transition-colors duration-200 hover:text-blue-primary focus-visible:ring-2 focus-visible:ring-blue-secondary"
                >
                  {chunks}
                </a>
              ),
            })}
          </p>
        </section>
      </div>
    </main>
  )
}
