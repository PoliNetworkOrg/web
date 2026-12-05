import { FiAward, FiBookOpen, FiUsers } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { CardIcon } from "@/components/card-icon"
import { CONTAINER, SECTION_LEAD, SECTION_TITLE } from "@/components/layout/page"
import { PeekCarousel } from "@/components/peek-carousel"
import { RevealGroup } from "@/components/reveal"

const cards = [
  { key: "community", icon: FiUsers },
  { key: "tools", icon: FiBookOpen },
  { key: "events", icon: FiAward },
] as const

const CARD_CLASS = "h-full p-0 [&_h3]:text-balance [&_p]:max-w-none"

export function AnswerSection() {
  const t = useTranslations("chiSiamo.answer")
  const text = (card: (typeof cards)[number]) => ({
    title: t(`cards.${card.key}.title`),
    description: t(`cards.${card.key}.description`),
    icon: card.icon,
  })
  return (
    <RevealGroup as="section" className={`${CONTAINER} flex flex-col gap-10 md:gap-14`}>
      <div className="flex flex-col items-center gap-4 text-center">
        <h2 className={SECTION_TITLE}>{t("title")}</h2>
        <p className={`${SECTION_LEAD} max-w-200 text-balance`}>{t("lead")}</p>
      </div>

      <div className="hidden gap-6 md:grid md:grid-cols-3">
        {cards.map((card) => (
          <CardIcon key={card.key} {...text(card)} size="compact" align="start" className={CARD_CLASS} />
        ))}
      </div>
      {/* Phones: a carousel instead of three stacked cards */}
      <PeekCarousel
        items={cards}
        getKey={(card) => card.key}
        render={(card) => <CardIcon {...text(card)} size="compact" align="start" className={CARD_CLASS} />}
        className="md:hidden"
      />
    </RevealGroup>
  )
}
