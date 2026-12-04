import { createFileRoute } from "@tanstack/react-router"
import { FiBook, FiFileText } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { CardIcon } from "@/components/card-icon"
import { CONTAINER, PAGE_HERO, PAGE_MAIN } from "@/components/layout/page"
import { Hero } from "@/components/ui/hero"
import { translate } from "@/i18n"
import type { Messages } from "@/i18n/messages"
import { pageMeta, STATIC_PAGE_HEADERS } from "@/lib/seo"

/** Their text is under `guide.cards.<key>` */
const guides: { key: keyof Messages["guide"]["cards"]; href: string; icon: typeof FiBook }[] = [
  { key: "general", href: "/guide/generali", icon: FiFileText },
  { key: "course", href: "/guide/corso", icon: FiBook },
]

export const Route = createFileRoute("/guide/")({
  head: ({ match }) => {
    const t = translate(match.context, "guide")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  headers: () => STATIC_PAGE_HEADERS,
  component: GuidesHome,
})

function GuidesHome() {
  const t = useTranslations("guide")
  return (
    <main className={PAGE_MAIN}>
      <section className={`${CONTAINER} ${PAGE_HERO}`}>
        <Hero title={t("hero.title")} description={t("hero.description")} />
      </section>

      {/* Two equal paths: same height, side by side from sm, and the whole card is the link */}
      <section className={CONTAINER}>
        <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-2 sm:gap-6">
          {guides.map((guide) => (
            <CardIcon
              key={guide.key}
              title={t(`cards.${guide.key}.title`)}
              description={t(`cards.${guide.key}.caption`)}
              href={guide.href}
              icon={guide.icon}
              cta={t(`cards.${guide.key}.cta`)}
              align="start"
              size="compact"
              hoverEffect
              className="h-full"
            />
          ))}
        </div>
      </section>
    </main>
  )
}
