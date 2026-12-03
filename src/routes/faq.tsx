import { createFileRoute } from "@tanstack/react-router"
import { useTranslations } from "use-intl"
import { FaqsTabs } from "@/components/faqs/faqs-tabs"
import { CONTAINER, CONTENT_HERO_GAP, CONTENT_MAIN, PAGE_HERO_TOP } from "@/components/layout/page"
import { Hero } from "@/components/ui/hero"
import { translate } from "@/i18n"
import { pageMeta } from "@/lib/seo"
import { cn } from "@/lib/utils"
import { fetchFaqs } from "@/queries/functions"

export const Route = createFileRoute("/faq")({
  loader: () => fetchFaqs(),
  head: ({ match }) => {
    const t = translate(match.context, "faq")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  component: FAQsPage,
})

function FAQsPage() {
  const categories = Route.useLoaderData()
  const t = useTranslations("faq")

  return (
    <main className={CONTENT_MAIN}>
      {/* The search sits right under the hero, as the group search does on the home */}
      <section aria-label={t("listLabel")} className={cn(CONTAINER, PAGE_HERO_TOP, CONTENT_HERO_GAP, "flex flex-col")}>
        <Hero title={t("meta.title")} description={t("meta.description")} />
        <FaqsTabs categories={categories} />
      </section>
    </main>
  )
}
