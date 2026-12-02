import { createFileRoute } from "@tanstack/react-router"
import { useLocale, useTranslations } from "use-intl"
import { DocumentCategoryCard } from "@/components/documents/document-category-card"
import { DocumentCategoryNav } from "@/components/documents/document-category-nav"
import { CONTAINER, EMPTY_STATE, PAGE_HERO_TOP } from "@/components/layout/page"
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
    // One block from the hero to the list: Figma leaves 156px under the description (136px on phones), less than the
    // gap between the sections of the other pages, and nothing else sits on the page
    <main className="flex w-full flex-col pb-24 md:pb-32 xl:pb-45">
      <section className={`${CONTAINER} ${PAGE_HERO_TOP} pb-34 md:pb-39`}>
        <Hero title={t("meta.title")} description={t("meta.description")} />
        {/* The PDFs are written in Italian only: English visitors learn it before opening one */}
        {locale !== "it" && (
          <p className="typo-body-large mt-6 text-balance text-center text-text-secondary">{t("languageNote")}</p>
        )}
      </section>

      <div className={`${CONTAINER} flex min-w-0 flex-col gap-6`}>
        {categories.length > 0 ? (
          <>
            <DocumentCategoryNav categories={categories.map(({ id, title }) => ({ id, title }))} />
            {categories.map((category) => (
              <DocumentCategoryCard key={category.id} category={category} />
            ))}
          </>
        ) : (
          // Only what admin published is listed: say why the list is empty instead of showing stand-ins
          <p className={EMPTY_STATE}>{backendUnavailable ? t("empty.unavailable") : t("empty.none")}</p>
        )}
      </div>
    </main>
  )
}
