import { Fragment } from "react"
import { useTranslations } from "use-intl"
import favoriteIcon from "@/assets/icons/collabora/favorite.svg?img"
import mailIcon from "@/assets/icons/collabora/mail.svg?img"
import promptSuggestionIcon from "@/assets/icons/collabora/prompt-suggestion.svg?img"
import { FillLine } from "@/components/fill-line"
import { CONTAINER, SECTION_TITLE } from "@/components/layout/page"
import { RevealGroup } from "@/components/reveal"
import { cn } from "@/lib/utils"
import { InfoCard, type InfoCardData } from "./info-card"

const EMAIL = "events@polinetwork.org"

/** The steps; their texts are in `collabora.contact.steps` */
const steps = [
  {
    key: "email",
    icon: mailIcon,
    iconClassName: "mr-2.5 h-5.5 w-7 md:mr-0 md:h-12 md:w-15",
    descriptionClassName: "max-w-56",
    // The only step that is an action: it opens the mail client
    href: `mailto:${EMAIL}`,
  },
  {
    key: "vision",
    icon: favoriteIcon,
    iconClassName: "mr-2.5 h-5.5 w-6 md:mt-0.5 md:mr-0 md:ml-0.5 md:h-12.5 md:w-13.5",
    descriptionClassName: "max-w-65.75",
  },
  {
    key: "feedback",
    icon: promptSuggestionIcon,
    iconClassName: "mr-2.5 h-5.5 w-7 md:mt-0.5 md:mr-0 md:h-11.75 md:w-15",
    descriptionClassName: "max-w-56",
  },
] as const

/** Figma's connectors between the steps, vertical while the cards are stacked: they fill one after the other. */
const connectorClassNames = [
  "from-[#51a2ff] to-[#0069a8]", // Vector 4
  "from-[#0069a8] to-[#74d4ff]", // Vector 5
]

export function ContactSection() {
  const t = useTranslations("collabora.contact")
  const cards: InfoCardData[] = steps.map(({ key, ...step }) => ({
    ...step,
    // The first step's title is the address it writes to
    title: key === "email" ? EMAIL : t(`steps.${key}.title`),
    description: t.rich(`steps.${key}.description`, { br: () => <br /> }),
    mobileDescription: t(`steps.${key}.mobile`),
  }))
  return (
    <RevealGroup as="section" className={CONTAINER}>
      <h2 className={cn(SECTION_TITLE, "mb-7.5 max-lg:text-center md:mb-9.25")}>{t("title")}</h2>

      {/* A row of equal steps from lg (tighter padding until 3xl); stacked below, at Figma's card width */}
      <div className="flex flex-col items-center md:items-start lg:flex-row lg:items-stretch">
        {cards.map((card, index) => (
          <Fragment key={card.title}>
            <InfoCard
              card={card}
              // In a row the three titles share the width, so they shrink and may wrap
              titleClassName="md:typo-headline-small lg:whitespace-normal"
              className="w-full md:w-104.25 md:shrink-0 lg:w-auto lg:min-w-0 lg:flex-1 lg:max-3xl:p-6"
            />
            {index < connectorClassNames.length && (
              <FillLine
                direction="down-then-across"
                step={index}
                steps={connectorClassNames.length}
                className="h-10 w-1 shrink-0 md:max-lg:ml-51.5 lg:h-1 lg:w-10 lg:self-center"
                fillClassName={cn("bg-linear-to-b lg:bg-linear-to-r", connectorClassNames[index])}
              />
            )}
          </Fragment>
        ))}
      </div>
    </RevealGroup>
  )
}
