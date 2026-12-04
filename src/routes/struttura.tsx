import { createFileRoute } from "@tanstack/react-router"
import { useTranslations } from "use-intl"
import { CONTAINER, PAGE_HERO, PAGE_MAIN, SECTION_TITLE } from "@/components/layout/page"
import { AssociationBodies } from "@/components/structure/association-bodies"
import { BoardGallery } from "@/components/structure/board-gallery"
import { CurrentRoles } from "@/components/structure/current-roles"
import { LegalStatus } from "@/components/structure/legal-status"
import { OrganizationChart } from "@/components/structure/organization-chart"
import { Participation } from "@/components/structure/participation"
import { Hero } from "@/components/ui/hero"
import { translate } from "@/i18n"
import { pageMeta, STATIC_PAGE_HEADERS } from "@/lib/seo"

const titleClass = `${SECTION_TITLE} text-center`
/** A heading closer to its content than SECTION_STACK's: the title belongs to what follows it */
const SECTION = `${CONTAINER} flex flex-col gap-6 md:gap-8`

export const Route = createFileRoute("/struttura")({
  head: ({ match }) => {
    const t = translate(match.context, "struttura")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  headers: () => STATIC_PAGE_HEADERS,
  component: StructurePage,
})

function StructurePage() {
  const t = useTranslations("struttura")
  return (
    <main className={PAGE_MAIN}>
      <section className={`${CONTAINER} ${PAGE_HERO}`}>
        <Hero title={t("hero.title")} description={t("hero.description")} />
      </section>
      <OrganizationChart />
      <section aria-labelledby="direttivo-title" className={SECTION}>
        <h2 id="direttivo-title" className={titleClass}>
          {t("sections.board")}
        </h2>
        <BoardGallery />
      </section>
      <section aria-labelledby="incarichi-title" className={SECTION}>
        <h2 id="incarichi-title" className={titleClass}>
          {t("sections.roles")}
        </h2>
        <CurrentRoles />
      </section>
      <section aria-labelledby="associazione-title" className={SECTION}>
        <h2 id="associazione-title" className={titleClass}>
          {t("sections.association")}
        </h2>
        <AssociationBodies />
      </section>
      <section aria-labelledby="partecipa-title" className={SECTION}>
        <h2 id="partecipa-title" className={titleClass}>
          {t("sections.participation")}
        </h2>
        <Participation />
      </section>
      <section aria-label={t("sections.legal")} className={CONTAINER}>
        <LegalStatus />
      </section>
    </main>
  )
}
