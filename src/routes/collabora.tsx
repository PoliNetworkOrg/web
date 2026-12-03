import { createFileRoute } from "@tanstack/react-router"
import { useTranslations } from "use-intl"
import { AboutSection } from "@/components/collabora/about-section"
import { AssociationSection } from "@/components/collabora/association-section"
import { CollaborationSection } from "@/components/collabora/collaboration-section"
import { CompanySection } from "@/components/collabora/company-section"
import { ContactSection } from "@/components/collabora/contact-section"
import { PhotoSlider } from "@/components/collabora/photo-slider"
import { CONTAINER, PAGE_HERO, PAGE_MAIN } from "@/components/layout/page"
import { Hero } from "@/components/ui/hero"
import { translate } from "@/i18n"
import { pageMeta, STATIC_PAGE_HEADERS } from "@/lib/seo"

export const Route = createFileRoute("/collabora")({
  head: ({ match }) => {
    const t = translate(match.context, "collabora")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  headers: () => STATIC_PAGE_HEADERS,
  component: CollaboraPage,
})

function CollaboraPage() {
  const t = useTranslations("collabora")
  return (
    <main className={PAGE_MAIN}>
      <section className={`${CONTAINER} ${PAGE_HERO}`}>
        <Hero title={t("hero.title")} description={t("hero.description")} />
      </section>
      <AboutSection />
      <CollaborationSection />
      <AssociationSection />
      <CompanySection />
      <PhotoSlider />
      <ContactSection />
    </main>
  )
}
