import { createFileRoute } from "@tanstack/react-router"
import { FaqsTabs } from "@/components/faqs/faqs-tabs"
import { CONTAINER, CONTENT_HERO_GAP, CONTENT_MAIN, PAGE_HERO_TOP } from "@/components/layout/page"
import { Hero } from "@/components/ui/hero"
import { pageMeta } from "@/lib/seo"
import { cn } from "@/lib/utils"
import { fetchFaqs } from "@/queries/functions"

export const Route = createFileRoute("/faq")({
  loader: () => fetchFaqs(),
  head: () => ({
    meta: pageMeta({ title: "FAQ", description: "Risposte chiare per vivere al meglio la community" }),
  }),
  component: FAQsPage,
})

function FAQsPage() {
  const categories = Route.useLoaderData()

  return (
    <main className={CONTENT_MAIN}>
      {/* The search sits right under the hero, as the group search does on the home */}
      <section
        aria-label="Domande frequenti"
        className={cn(CONTAINER, PAGE_HERO_TOP, CONTENT_HERO_GAP, "flex flex-col")}
      >
        <Hero title="FAQ" description="Risposte chiare per vivere al meglio la community" />
        <FaqsTabs categories={categories} />
      </section>
    </main>
  )
}
