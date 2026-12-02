import { createFileRoute } from "@tanstack/react-router"
import { useTranslations } from "use-intl"
import { FaqsTabs } from "@/components/faqs/faqs-tabs"
import { CONTAINER, PAGE_HERO, PAGE_MAIN } from "@/components/layout/page"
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
    <main className={PAGE_MAIN}>
      {/* The same break after the hero as on the other pages (Associazioni, Team…) */}
      <section className={cn(CONTAINER, PAGE_HERO)}>
        <Hero title={t("meta.title")} description={t("meta.description")} />
      </section>
      <section aria-label={t("listLabel")} className={CONTAINER}>
        <FaqsTabs categories={categories} />
      </section>
    </main>
  )
}
