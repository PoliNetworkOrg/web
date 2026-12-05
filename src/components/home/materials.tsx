import type { IconType } from "react-icons"
import { FiArrowUpRight, FiBookOpen, FiUploadCloud } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { CardIcon } from "@/components/card-icon"
import { MATERIALS_URL } from "@/components/header/constants"
import { CONTAINER } from "@/components/layout/page"
import { Link } from "@/components/link"
import { Reveal } from "@/components/reveal"
import { Button } from "@/components/ui/button"
import type { Messages } from "@/i18n/messages"
import { cn } from "@/lib/utils"
import { CardCaption } from "../card-caption"

// Uploading isn't live yet: its card says so and leads nowhere until it is.
const featuredCards: {
  key: keyof Messages["home"]["materials"]["cards"]
  icon: IconType
  href?: string
  comingSoon?: boolean
}[] = [
  { key: "upload", icon: FiUploadCloud, comingSoon: true },
  { key: "browse", icon: FiBookOpen, href: MATERIALS_URL },
]

export function Materials() {
  const t = useTranslations("home.materials")
  const tStatus = useTranslations("common.status")
  return (
    <section
      className={cn(
        CONTAINER,
        "grid grid-cols-1 gap-y-6 py-14 sm:gap-y-8 sm:py-24 xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] xl:gap-x-16 xl:gap-y-10 xl:py-32"
      )}
    >
      <Reveal
        as="h2"
        className="typo-display-fluid-extralarge text-center text-gradient-grey xl:col-start-2 xl:text-start"
      >
        {t("title")}
      </Reveal>

      <Reveal
        delay={0.1}
        className="flex flex-col items-center gap-8 text-center xl:col-start-2 xl:row-start-2 xl:items-start xl:text-start"
      >
        <p className="typo-body-large hidden max-w-xl sm:block">{t("description")}</p>
        <p className="typo-body-large max-w-lg sm:hidden">{t("descriptionShort")}</p>
        <Button variant="primary" size="lg" className="w-fit" asChild>
          <Link href={MATERIALS_URL}>
            {t("cta")}
            <FiArrowUpRight />
          </Link>
        </Button>
      </Reveal>

      <div className="mx-auto grid w-full max-w-4xl gap-4 pt-6 sm:grid-cols-2 sm:gap-6 sm:pt-8 xl:col-start-1 xl:row-start-2 xl:max-w-none xl:pt-0">
        {featuredCards.map((card, i) => (
          <Reveal key={card.key} delay={0.1 + i * 0.1} className="h-full">
            <CardCaption
              title={t(`cards.${card.key}.title`)}
              caption={t(`cards.${card.key}.description`)}
              badge={card.comingSoon ? tStatus("comingSoon") : undefined}
              icon={card.icon}
              href={card.href}
              className="h-auto w-full p-6 xl:hidden"
            />
            <CardIcon
              title={t(`cards.${card.key}.title`)}
              description={t(`cards.${card.key}.description`)}
              badge={card.comingSoon ? tStatus("comingSoon") : undefined}
              icon={card.icon}
              href={card.href}
              size="md"
              className="hidden h-full xl:block"
            />
          </Reveal>
        ))}
      </div>
    </section>
  )
}
