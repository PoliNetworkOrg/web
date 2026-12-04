import { useTranslations } from "use-intl"
import { RevealGroup } from "@/components/reveal"
import type { Messages } from "@/i18n/messages"
import { Highlight } from "../collabora/section"
import { ContactCard } from "../contact-card"
import { CONTAINER, SECTION_LEAD, SECTION_TITLE } from "../layout/page"
import { PeekCarousel } from "../peek-carousel"

/** Where to write for anything the cards don't cover */
const GENERAL_EMAIL = "direttivo@polinetwork.org"

const contactCards: { key: keyof Messages["contatti"]["email"]["cards"]; email: string }[] = [
  { key: "it", email: "it@polinetwork.org" },
  { key: "board", email: "direttivo@polinetwork.org" },
  { key: "applications", email: "hr@polinetwork.org" },
  { key: "partnerships", email: "events@polinetwork.org" },
]

export function EmailSection() {
  const t = useTranslations("contatti.email")
  const cards = contactCards.map(({ key, email }) => ({
    title: t(`cards.${key}.title`),
    description: t.rich(`cards.${key}.description`, { highlight: (chunks) => <Highlight>{chunks}</Highlight> }),
    email,
  }))
  return (
    <RevealGroup as="section" className={`${CONTAINER} flex flex-col gap-6 max-lg:items-center max-lg:text-center`}>
      <h2 className={SECTION_TITLE}>{t("title")}</h2>
      <p className={SECTION_LEAD}>
        {t.rich("description", {
          address: GENERAL_EMAIL,
          email: (chunks) => (
            <a
              href={`mailto:${GENERAL_EMAIL}`}
              className="rounded-sm text-blue-secondary decoration-1 underline-offset-4 outline-none transition-colors duration-200 hover:text-blue-primary hover:underline focus-visible:underline focus-visible:ring-2 focus-visible:ring-blue-secondary"
            >
              {chunks}
            </a>
          ),
        })}
      </p>

      {/* 2×2 between one and four columns, so no card is left alone on a row */}
      <div className="mt-4 hidden gap-6 md:grid md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <ContactCard key={card.email} {...card} />
        ))}
      </div>
      {/* Phones: a carousel instead of four stacked cards */}
      <PeekCarousel
        items={cards}
        getKey={(card) => card.email}
        render={(card) => <ContactCard {...card} />}
        className="mt-4 md:hidden"
      />
    </RevealGroup>
  )
}
