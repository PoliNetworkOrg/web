import { FiUsers } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { Glass } from "@/components/glass"
import { GradientIcon } from "@/components/gradient-icon"
import { Image } from "@/components/image"
import { CONTAINER, SECTION_LEAD, SECTION_TITLE } from "@/components/layout/page"
import { RevealGroup } from "@/components/reveal"
import { Button } from "@/components/ui/button"
import { teamLeads, usePeopleText } from "@/lib/people"
import { cn } from "@/lib/utils"
import { applicationHref, type Team } from "./constants"

/**
 * Each specialism on a glass card. They are not links, so the cards have no hover state. Two to a row on phones too,
 * smaller there: a full-width card each made the list longer than the team's own text
 */
function RoleList({ team }: { team: Team }) {
  const t = useTranslations("team")
  return (
    <ul
      aria-label={t("rolesLabel", { team: t(`teams.${team.key}.title`) })}
      className="grid w-full min-w-0 grid-cols-2 gap-3 sm:gap-6"
    >
      {team.roles.map(({ key, icon }) => (
        <li key={key} className="min-w-0">
          <Glass className="flex h-full min-w-0 items-center gap-3 rounded-3xl border-white/50 bg-background-blur p-3 sm:gap-4 sm:rounded-rectangles sm:p-5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/70 sm:size-12 sm:rounded-rectangles">
              {typeof icon !== "function" ? (
                <Image src={icon} alt="" width={24} height={24} className="size-5 sm:size-6" />
              ) : (
                <GradientIcon icon={icon} className="size-5 sm:size-6" />
              )}
            </span>
            <span className="typo-title-small sm:typo-title-large min-w-0 text-balance text-text-primary">
              {t(`roles.${key}`)}
            </span>
          </Glass>
        </li>
      ))}
    </ul>
  )
}

/** Who leads the team today, from the register in lib/people */
function Leads({ team }: { team: Team }) {
  const t = useTranslations("team")
  const people = usePeopleText()
  const leads = teamLeads(team.id)
  if (leads.length === 0) return null
  return (
    <ul aria-label={t("leadsLabel", { team: t(`teams.${team.key}.title`) })} className="flex flex-wrap gap-x-8 gap-y-3">
      {leads.map((lead, index) => (
        <li key={`${index}:${lead.name ?? ""}`} className="flex flex-col">
          <span className="typo-title-medium text-text-primary">{people.name(lead)}</span>
          {lead.role && <span className="typo-body-medium text-text-secondary">{people.role(lead.role)}</span>}
        </li>
      ))}
    </ul>
  )
}

function JoinButton({ team }: { team: Team }) {
  const t = useTranslations("team")
  return (
    <Button asChild size="lg" className="w-fit">
      <a href={applicationHref(t("application.teamSubject", { team: t(`teams.${team.key}.title`) }))}>
        {t("join")} <FiUsers aria-hidden />
      </a>
    </Button>
  )
}

/** `reverse` puts the specialisms on the left: the page alternates sides from one team to the next. */
export function TeamSection({ team, reverse = false }: { team: Team; reverse?: boolean }) {
  const t = useTranslations("team.teams")
  const title = (
    <h2 id={`${team.id}-title`} className={SECTION_TITLE}>
      {t(`${team.key}.title`)}
    </h2>
  )
  const description = <p className={cn(SECTION_LEAD, "max-w-145")}>{t(`${team.key}.description`)}</p>

  return (
    <RevealGroup
      as="section"
      id={team.id}
      aria-labelledby={`${team.id}-title`}
      className={cn(
        CONTAINER,
        "grid scroll-mt-36 items-center gap-10 xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] xl:gap-16",
        reverse && "xl:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]"
      )}
    >
      <div
        className={cn("flex min-w-0 flex-col gap-6 max-xl:items-center max-xl:text-center", reverse && "xl:order-last")}
      >
        {title}
        {description}
        <Leads team={team} />
        <div className="pt-2">
          <JoinButton team={team} />
        </div>
      </div>
      <RoleList team={team} />
    </RevealGroup>
  )
}
