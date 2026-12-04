import { createFileRoute } from "@tanstack/react-router"
import { FiBook, FiStar } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { CardIcon } from "@/components/card-icon"
import { GroupSearch } from "@/components/home/group-search"
import { CONTAINER, CONTENT_HERO_GAP, CONTENT_MAIN, PAGE_HERO_TOP } from "@/components/layout/page"
import { Hero } from "@/components/ui/hero"
import { translate } from "@/i18n"
import type { Messages } from "@/i18n/messages"
import { pageMeta, STATIC_PAGE_HEADERS } from "@/lib/seo"
import { cn } from "@/lib/utils"

/** Their text is under `gruppi.home.cards.<key>` */
const groups: { key: keyof Messages["gruppi"]["home"]["cards"]; href: string; icon: typeof FiBook }[] = [
  { key: "didattica", href: "/gruppi/didattica", icon: FiBook },
  { key: "extra", href: "/gruppi/extra", icon: FiStar },
]

export const Route = createFileRoute("/gruppi/")({
  head: ({ match }) => {
    const t = translate(match.context, "gruppi")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  headers: () => STATIC_PAGE_HEADERS,
  component: Home,
})

function Home() {
  const t = useTranslations("gruppi.home")
  return (
    <main className={CONTENT_MAIN}>
      {/* The search and the two kinds of group are the page's content, as the search and the tabs are on the FAQ */}
      <section className={cn(CONTAINER, PAGE_HERO_TOP, CONTENT_HERO_GAP, "flex flex-col items-center")}>
        <Hero title={t("title")} description={t("description")} />

        <div className="flex w-full flex-col items-center gap-12 md:gap-16">
          <GroupSearch />
          <div className="flex w-full flex-col items-center justify-center gap-4 md:flex-row md:gap-13">
            {groups.map((group) => (
              <CardIcon
                key={group.key}
                title={t(`cards.${group.key}.title`)}
                description={t(`cards.${group.key}.caption`)}
                href={group.href}
                icon={group.icon}
                cta={t(`cards.${group.key}.cta`)}
                align="start"
                hoverEffect
                className="w-full max-w-108"
                size="compact"
              />
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
