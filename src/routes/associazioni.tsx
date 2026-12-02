import { createFileRoute } from "@tanstack/react-router"
import { useTranslations } from "use-intl"
import { AssociationsList } from "@/components/associations/associations-list"
import { CONTAINER, CONTENT_HERO, CONTENT_MAIN } from "@/components/layout/page"
import { Hero } from "@/components/ui/hero"
import { translate } from "@/i18n"
import { pageMeta } from "@/lib/seo"
import { fetchAssociations } from "@/queries/functions"

export const Route = createFileRoute("/associazioni")({
  loader: () => fetchAssociations(),
  head: ({ match }) => {
    const t = translate(match.context, "associazioni")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  component: AssociationsPage,
})

function AssociationsPage() {
  const associations = Route.useLoaderData()
  const t = useTranslations("associazioni")

  return (
    <main className={CONTENT_MAIN}>
      <section className={`${CONTAINER} ${CONTENT_HERO}`}>
        <Hero title={t("meta.title")} description={t("meta.description")} />
      </section>

      {/* Figma's list column: 1200px at 1728 */}
      <section aria-label={t("listLabel")} className={CONTAINER}>
        <div className="mx-auto w-full max-w-300">
          <AssociationsList associations={associations} />
        </div>
      </section>
    </main>
  )
}
