import { createFileRoute } from "@tanstack/react-router"
import { useTranslations } from "use-intl"
import { AcknowledgementsDirectory } from "@/components/acknowledgements/directory-view"
import { CONTAINER, CONTENT_MAIN, PAGE_HERO_TOP, SECTION_LEAD } from "@/components/layout/page"
import { Hero } from "@/components/ui/hero"
import { translate } from "@/i18n"
import { pageMeta } from "@/lib/seo"
import { cn } from "@/lib/utils"
import { fetchAcknowledgements } from "@/queries/functions"

export const Route = createFileRoute("/ringraziamenti")({
  loader: () => fetchAcknowledgements(),
  head: ({ match }) => {
    const t = translate(match.context, "ringraziamenti")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  component: AcknowledgementsPage,
})

function AcknowledgementsPage() {
  const t = useTranslations("ringraziamenti")
  const { acknowledgements, projectCatalog } = Route.useLoaderData()

  return (
    <main className={CONTENT_MAIN}>
      <div className={cn(CONTAINER, PAGE_HERO_TOP, "flex flex-col gap-10 md:gap-16")}>
        <Hero title={t("hero.title")} description={t("meta.description")} />
        <section aria-labelledby="crediti" className="flex flex-col gap-6">
          <h2 id="crediti" className="sr-only">
            {t("directory.title")}
          </h2>
          <p className={cn(SECTION_LEAD, "text-center")}>
            {t.rich("directory.thanks", {
              accent: (chunks) => <span className="text-blue-secondary dark:text-sky-300">{chunks}</span>,
            })}
          </p>
          <AcknowledgementsDirectory data={acknowledgements} projectCatalog={projectCatalog} />
        </section>
      </div>
    </main>
  )
}
