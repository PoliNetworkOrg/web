import { FiMail } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { InfoCard } from "@/components/collabora/info-card"
import { highlight } from "@/components/collabora/section"
import { FillLine } from "@/components/fill-line"
import { CONTAINER, SECTION_LEAD, SECTION_TITLE } from "@/components/layout/page"
import { RevealGroup } from "@/components/reveal"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { JoinCards } from "./cards"
import { ADMIN_APPLICATION_ADDRESS, adminCards, adminSteps, mailto } from "./constants"

export function AdminSection() {
  const t = useTranslations("unisciti.admin")
  const cards = adminCards.map(({ key, ...card }) => ({
    ...card,
    title: t(`cards.${key}.title`),
    description: t(`cards.${key}.description`),
  }))
  const steps = adminSteps.map(({ key, ...card }) => ({
    ...card,
    title: t(`steps.${key}.title`),
    description: t(`steps.${key}.description`),
  }))
  return (
    <RevealGroup as="section" id="admin" className={cn(CONTAINER, "flex scroll-mt-36 flex-col gap-20 xl:gap-25")}>
      <div className="grid min-w-0 items-start gap-12.5 xl:grid-cols-2 xl:gap-20">
        <div className="flex min-w-0 flex-col gap-7.5 max-xl:items-center max-xl:text-center">
          <h2 className={SECTION_TITLE}>{t("title")}</h2>
          <div className={cn(SECTION_LEAD, "flex max-w-200 flex-col gap-6.25")}>
            <p>{t("presence")}</p>
            <p>{t.rich("skills", { blue: highlight })}</p>
            <p>{t.rich("community", { blue: highlight })}</p>
          </div>
        </div>
        <JoinCards cards={cards} carousel />
      </div>
      <div className="flex flex-col gap-7.5">
        <h3 className="typo-title-large sm:typo-headline-medium text-balance text-text-primary max-lg:text-center">
          {t("stepsTitle")}
        </h3>
        <ol className="grid gap-7.5 lg:grid-cols-3 lg:gap-15">
          {steps.map((card, index) => (
            <li key={card.title} className="relative min-w-0">
              <InfoCard
                card={card}
                className="h-full md:p-8"
                titleClassName="md:typo-title-large md:whitespace-normal text-balance"
              />
              {index < steps.length - 1 && (
                // The line to the next card from lg, filling with blue one after the other
                <FillLine
                  direction="across"
                  step={index}
                  steps={steps.length - 1}
                  className="-translate-y-1/2 absolute top-1/2 left-full hidden h-1 w-15 lg:block"
                  fillClassName="bg-linear-to-r from-blue-secondary to-blue-primary"
                />
              )}
            </li>
          ))}
        </ol>
        <div className="flex flex-col items-start gap-7.5 pt-5 max-lg:items-center max-lg:text-center">
          <p className={cn(SECTION_LEAD, "max-w-200")}>{t.rich("firstStep", { blue: highlight })}</p>
          <Button asChild size="lg">
            <a href={mailto(ADMIN_APPLICATION_ADDRESS, t("emailSubject"))}>
              {t("contact")}
              <FiMail aria-hidden />
            </a>
          </Button>
        </div>
      </div>
    </RevealGroup>
  )
}
