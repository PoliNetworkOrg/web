import { createFileRoute } from "@tanstack/react-router"
import { useLocale, useTranslations } from "use-intl"
import { DocumentCategoryCard } from "@/components/documents/document-category-card"
import { CONTAINER, CONTENT_HERO, CONTENT_MAIN, EMPTY_STATE } from "@/components/layout/page"
import { Hero } from "@/components/ui/hero"
import { translate } from "@/i18n"
import { pageMeta } from "@/lib/seo"
import { fetchDocumentCatalog } from "@/queries/functions"

export const Route = createFileRoute("/documenti/")({
  // Uploaded from the admin dashboard: read from the backend at request time, like /progetti
  loader: () => fetchDocumentCatalog(),
  head: ({ match }) => {
    const t = translate(match.context, "documenti")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  component: DocumentsPage,
})

function DocumentsPage() {
  const { categories, backendUnavailable } = Route.useLoaderData()
  const t = useTranslations("documenti")
  const locale = useLocale()

  return (
    <main className={CONTENT_MAIN}>
      <section className={`${CONTAINER} ${CONTENT_HERO}`}>
        <Hero title={t("meta.title")} description={t("meta.description")} />
        {/* The PDFs are written in Italian only: English visitors learn it before opening one */}
        {locale !== "it" && (
          <p className="typo-body-large mt-6 text-balance text-center text-text-secondary">{t("languageNote")}</p>
        )}
      </section>

      <div className={`${CONTAINER} flex min-w-0 flex-col gap-6`}>
        {categories.length > 0 ? (
          categories.map((category) => <DocumentCategoryCard key={category.id} category={category} />)
        ) : (
          // Only what admin published is listed: say why the list is empty instead of showing stand-ins
          <p className={EMPTY_STATE}>{backendUnavailable ? t("empty.unavailable") : t("empty.none")}</p>
        )}
      </div>
    </main>
  )
}
