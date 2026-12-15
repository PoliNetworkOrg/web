import { createFileRoute } from "@tanstack/react-router"
import { FiUsers } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { ClosingCta } from "@/components/layout/closing-cta"
import { CONTAINER, PAGE_HERO, PAGE_MAIN } from "@/components/layout/page"
import { applicationHref, teams } from "@/components/team/constants"
import { TeamSection } from "@/components/team/team-section"
import { Button } from "@/components/ui/button"
import { Hero } from "@/components/ui/hero"
import { translate } from "@/i18n"
import { pageMeta, STATIC_PAGE_HEADERS } from "@/lib/seo"

export const Route = createFileRoute("/team")({
  head: ({ match }) => {
    const t = translate(match.context, "team")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  headers: () => STATIC_PAGE_HEADERS,
  component: TeamPage,
})

function TeamPage() {
  const t = useTranslations("team")
  return (
    <main className={PAGE_MAIN}>
      <section className={`${CONTAINER} ${PAGE_HERO}`}>
        <Hero
          title={t("hero.title")}
          description={t("hero.description")}
          descriptionClassName="dark:text-gradient-highlight"
        />
      </section>
      {teams.map((team, index) => (
        <TeamSection key={team.id} team={team} reverse={index % 2 === 1} />
      ))}
      <ClosingCta
        title={t("closing.title")}
        lead={t("closing.lead")}
        action={
          <Button asChild size="lg">
            <a href={applicationHref(t("application.subject"))}>
              {t("join")} <FiUsers aria-hidden />
            </a>
          </Button>
        }
      />
    </main>
  )
}
