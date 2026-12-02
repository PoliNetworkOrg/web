import { createFileRoute } from "@tanstack/react-router"
import { useLocale, useTranslations } from "use-intl"
import { PdfViewerLoader } from "@/components/documents/pdf-viewer-loader"
import { Glass } from "@/components/glass"
import { CONTAINER } from "@/components/layout/page"
import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"
import { translate } from "@/i18n"
import { localizePath } from "@/i18n/config"
import { missingPage, pageMeta } from "@/lib/seo"
import { fetchDocument } from "@/queries/functions"

export const Route = createFileRoute("/documenti/view/$slug")({
  // Uploaded from the admin dashboard: a new version or document shows up without a rebuild
  loader: async ({ params, context }) => {
    const { document, backendUnavailable } = await fetchDocument({ data: { slug: params.slug } })
    // A backend outage is not a missing document: the page says so and offers a retry instead of a 404
    if (!document && !backendUnavailable) throw missingPage({ title: translate(context, "documenti")("meta.title") })
    return { document }
  },
  // The outage page answers 200, and unlisted documents open only from their link: keep both out of search results
  head: ({ loaderData, match }) => {
    const t = translate(match.context, "documenti")
    return {
      meta: loaderData
        ? pageMeta({
            title: loaderData.document?.title ?? t("meta.title"),
            noindex: !loaderData.document || !!loaderData.document.unlisted,
          })
        : [],
    }
  },
  component: DocumentViewerPage,
})

function DocumentViewerPage() {
  const { slug } = Route.useParams()
  const { document } = Route.useLoaderData()
  if (!document) return <DocumentsUnavailable slug={slug} />

  return (
    // On phones the viewer takes nearly the whole screen: 12px gutters and less room above, so the page is readable
    <main className={`${CONTAINER} pt-28 pb-6 max-sm:px-3 sm:pt-40 sm:pb-10`}>
      <PdfViewerLoader document={document} />
    </main>
  )
}

function DocumentsUnavailable({ slug }: { slug: string }) {
  const t = useTranslations("documenti")
  const locale = useLocale()
  return (
    <main className={`${CONTAINER} pt-40 pb-6 sm:pb-10`}>
      <Glass className="flex flex-col items-start gap-6 rounded-rectangles border-white/50 bg-background-blur p-6 sm:p-10">
        <h1 className="typo-headline-small sm:typo-headline-medium hyphens-auto break-words text-text-primary">
          {t("unavailable.title")}
        </h1>
        <p className="typo-body-large text-text-secondary">{t("unavailable.description")}</p>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="primary">
            <a href={localizePath(`/documenti/view/${encodeURIComponent(slug)}`, locale)}>{t("unavailable.retry")}</a>
          </Button>
          <Button asChild variant="glass">
            <Link href="/documenti">{t("backToDocuments")}</Link>
          </Button>
        </div>
      </Glass>
    </main>
  )
}
