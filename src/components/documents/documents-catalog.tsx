import { FiCloudOff, FiFileText } from "react-icons/fi"
import { useLocale, useTranslations } from "use-intl"
import { CONTAINER, CONTENT_HERO, CONTENT_MAIN } from "@/components/layout/page"
import { EmptyState } from "@/components/ui/empty-state"
import { Hero } from "@/components/ui/hero"
import { DocumentCategoryCard } from "./document-category-card"
import type { DocumentCategory } from "./types"

/** The /documenti page: also drawn, blurred, behind the viewer that opens over it */
export function DocumentsCatalog({
  categories,
  backendUnavailable,
}: {
  categories: DocumentCategory[]
  backendUnavailable: boolean
}) {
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
          <EmptyState icon={backendUnavailable ? FiCloudOff : FiFileText}>
            {backendUnavailable ? t("empty.unavailable") : t("empty.none")}
          </EmptyState>
        )}
      </div>
    </main>
  )
}
