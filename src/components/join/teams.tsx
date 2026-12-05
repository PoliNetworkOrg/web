import { FiArrowUpRight } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { highlight } from "@/components/collabora/section"
import { CONTAINER, SECTION_LEAD, SECTION_TITLE } from "@/components/layout/page"
import { Link } from "@/components/link"
import { RevealGroup } from "@/components/reveal"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { JoinCards } from "./cards"
import { teamCards } from "./constants"

export function TeamsSection() {
  const t = useTranslations("unisciti.teams")
  const cards = teamCards.map(({ key, ...card }) => ({
    ...card,
    title: t(`cards.${key}.title`),
    description: t(`cards.${key}.description`),
  }))
  return (
    <RevealGroup
      as="section"
      id="team"
      className={cn(CONTAINER, "grid scroll-mt-36 items-start gap-12.5 xl:grid-cols-2 xl:gap-20")}
    >
      <div className="flex min-w-0 flex-col items-start gap-7.5 max-xl:items-center max-xl:text-center">
        <h2 className={SECTION_TITLE}>{t("title")}</h2>
        <div className={cn(SECTION_LEAD, "flex max-w-200 flex-col gap-6.25")}>
          <p>{t.rich("role", { blue: highlight })}</p>
          <p>{t.rich("experience", { blue: highlight })}</p>
          <p>{t.rich("building", { blue: highlight })}</p>
        </div>
        <Button asChild size="lg" className="mt-2 max-w-full">
          <Link href="/team">
            {t("discover")} <FiArrowUpRight aria-hidden />
          </Link>
        </Button>
      </div>
      <div className="hidden min-w-0 md:block">
        <JoinCards cards={cards} />
      </div>
    </RevealGroup>
  )
}
