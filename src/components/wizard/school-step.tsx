import { useTranslations } from "use-intl"
import { CardIcon } from "@/components/card-icon"
import { SCHOOLS } from "@/components/wizard/constants"
import { DEFAULT_SCHOOL_ICON, SCHOOL_ICONS } from "@/components/wizard/school-icons"
import { WizardShell } from "@/components/wizard/wizard-shell"
import type { StepHrefBuilder } from "@/utils/step-href"

export function SchoolStep({
  caption,
  landingHref,
  stepHref,
}: {
  caption: string
  landingHref: string
  stepHref: StepHrefBuilder
}) {
  const t = useTranslations("gruppi")
  return (
    <WizardShell
      activeStep={0}
      title={t("wizard.school.title")}
      caption={caption}
      backHref={landingHref}
      closeHref={landingHref}
    >
      <div className="grid gap-4 md:grid-cols-2 md:gap-6 lg:gap-12.5">
        {SCHOOLS.map((school) => (
          <CardIcon
            key={school.slug}
            title={t(`schools.${school.key}`)}
            icon={SCHOOL_ICONS[school.slug] ?? DEFAULT_SCHOOL_ICON}
            href={stepHref({ school: school.slug })}
            size={{ base: "sm", md: "md" }}
            className="school-card"
            // At 28px the school names wrapped onto 4-5 lines on phones, above the page title's size
            titleClassName="typo-headline-extrasmall md:typo-headline-medium"
          />
        ))}
      </div>
    </WizardShell>
  )
}
