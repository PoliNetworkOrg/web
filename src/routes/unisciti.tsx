import { createFileRoute } from "@tanstack/react-router"
import { useTranslations } from "use-intl"
import { AdminSection } from "@/components/join/admin"
import { Introduction } from "@/components/join/introduction"
import { MembershipSection } from "@/components/join/membership"
import { TeamsSection } from "@/components/join/teams"
import { CONTAINER, PAGE_HERO } from "@/components/layout/page"
import { Hero } from "@/components/ui/hero"
import { translate } from "@/i18n"
import { pageMeta, STATIC_PAGE_HEADERS } from "@/lib/seo"

export const Route = createFileRoute("/unisciti")({
  head: ({ match }) => {
    const t = translate(match.context, "unisciti")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  headers: () => STATIC_PAGE_HEADERS,
  component: JoinPage,
})

function JoinPage() {
  const t = useTranslations("unisciti")
  return (
    // 5/4 of PAGE_MAIN's rhythm (96/128/180px): a long page of dense text needs more air between its sections
    <main className="flex w-full flex-col gap-30 pb-30 md:gap-40 md:pb-40 xl:gap-56.25 xl:pb-56.25">
      <section className={`${CONTAINER} ${PAGE_HERO}`}>
        <Hero title={t("hero.title")} description={t("hero.description")} />
      </section>
      <Introduction />
      <AdminSection />
      <TeamsSection />
      <MembershipSection />
    </main>
  )
}
