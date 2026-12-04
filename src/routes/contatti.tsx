import { createFileRoute } from "@tanstack/react-router"
import { useTranslations } from "use-intl"
import { CollaboraSection } from "@/components/contact/collabora-section"
import { EmailSection } from "@/components/contact/email-section"
import { GroupsSection } from "@/components/contact/groups-section"
import { CONTAINER, PAGE_HERO, PAGE_MAIN } from "@/components/layout/page"
import { Hero } from "@/components/ui/hero"
import { translate } from "@/i18n"
import { pageMeta, STATIC_PAGE_HEADERS } from "@/lib/seo"

export const Route = createFileRoute("/contatti")({
  head: ({ match }) => {
    const t = translate(match.context, "contatti")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  headers: () => STATIC_PAGE_HEADERS,
  component: Contact,
})

function Contact() {
  const t = useTranslations("contatti.hero")
  return (
    <main className={PAGE_MAIN}>
      <section className={`${CONTAINER} ${PAGE_HERO}`}>
        <Hero title={t("title")} description={t("description")} />
      </section>
      <GroupsSection />
      <CollaboraSection />
      <EmailSection />
    </main>
  )
}
