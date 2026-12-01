import { createFileRoute } from "@tanstack/react-router"
import { DocumentCategoryCard } from "@/components/documents/document-category-card"
import { DocumentCategoryNav } from "@/components/documents/document-category-nav"
import { CONTAINER, CONTENT_HERO, CONTENT_MAIN, EMPTY_STATE } from "@/components/layout/page"
import { Hero } from "@/components/ui/hero"
import { pageMeta } from "@/lib/seo"
import { fetchDocumentCatalog } from "@/queries/functions"

export const Route = createFileRoute("/documenti/")({
  // Uploaded from the admin dashboard: read from the backend at request time, like /progetti
  loader: () => fetchDocumentCatalog(),
  head: () => ({
    meta: pageMeta({ title: "Documenti", description: "Tutti i documenti che cerchi, in un unico posto." }),
  }),
  component: DocumentsPage,
})

function DocumentsPage() {
  const { categories, backendUnavailable } = Route.useLoaderData()

  return (
    <main className={CONTENT_MAIN}>
      <section className={`${CONTAINER} ${CONTENT_HERO}`}>
        <Hero title="Documenti" description="Tutti i documenti che cerchi, in un unico posto." />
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
          <p className={EMPTY_STATE}>
            {backendUnavailable
              ? "I documenti non sono disponibili al momento. Riprova più tardi."
              : "Non ci sono ancora documenti pubblicati."}
          </p>
        )}
      </div>
    </main>
  )
}
