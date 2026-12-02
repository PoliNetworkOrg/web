import { createFileRoute } from "@tanstack/react-router"
import { useTranslations } from "use-intl"
import { CONTAINER, CONTENT_END, CONTENT_SECTIONS } from "@/components/layout/page"
import { FAQsPage } from "@/components/matricole/faqs"
import { MatricoleGuides } from "@/components/matricole/guides"
import { MatricoleIntro } from "@/components/matricole/intro"
import { translate } from "@/i18n"
import { pageMeta } from "@/lib/seo"
import { fetchFreshmanContent } from "@/queries/functions"

export const Route = createFileRoute("/matricole/")({
  loader: () => fetchFreshmanContent(),
  head: ({ match }) => {
    const t = translate(match.context, "matricole")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  component: MatricolePage,
})

function MatricolePage() {
  const content = Route.useLoaderData()
  const t = useTranslations("matricole")
  return (
    <main className={`${CONTENT_SECTIONS} ${CONTENT_END}`}>
      <MatricoleIntro resources={content?.resources ?? []} />
      {content ? (
        <>
          <MatricoleGuides content={content} />
          <FAQsPage faqs={content.faqs} />
        </>
      ) : (
        <p className={`${CONTAINER} typo-body-large text-center text-text-primary`}>{t("unavailable")}</p>
      )}
    </main>
  )
}
