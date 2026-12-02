import { createFileRoute } from "@tanstack/react-router"
import { FiBook, FiStar } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { CardIcon } from "@/components/card-icon"
import { GroupSearch } from "@/components/home/group-search"
import { PAGE_HERO_TOP } from "@/components/layout/page"
import { translate } from "@/i18n"
import type { Messages } from "@/i18n/messages"
import { pageMeta, STATIC_PAGE_HEADERS } from "@/lib/seo"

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
    <main className="w-full">
      <div className={`${PAGE_HERO_TOP} flex min-h-svh flex-col items-center gap-16 px-6 pb-32 md:gap-20`}>
        <div className="flex w-full flex-col items-center gap-5 text-center">
          <h1 className="typo-display-fluid-extralarge w-fit py-4 text-gradient-grey motion-safe:animate-hero-enter md:py-10">
            {t("title")}
          </h1>
          <GroupSearch />
        </div>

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
    </main>
  )
}
