import { createFileRoute } from "@tanstack/react-router"
import { useTranslations } from "use-intl"
import { CardIcon } from "@/components/card-icon"
import { CONTAINER, CONTENT_HERO_GAP, CONTENT_MAIN, PAGE_HERO_TOP } from "@/components/layout/page"
import { materialArchives } from "@/components/materials/constants"
import { Hero } from "@/components/ui/hero"
import { translate } from "@/i18n"
import { pageMeta, STATIC_PAGE_HEADERS } from "@/lib/seo"
import { cn } from "@/lib/utils"

export const Route = createFileRoute("/materiali")({
  head: ({ match }) => {
    const t = translate(match.context, "materiali")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  headers: () => STATIC_PAGE_HEADERS,
  component: MaterialsPage,
})

function MaterialsPage() {
  const t = useTranslations("materiali")

  return (
    <main className={CONTENT_MAIN}>
      <section className={cn(CONTAINER, PAGE_HERO_TOP, CONTENT_HERO_GAP, "flex flex-col items-center")}>
        <Hero title={t("meta.title")} description={t("meta.description")} />

        {/* One card per degree programme, each leading to its GitLab archive: the course's icon in the site's blue
            gradient over its name, as the cards on the rest of the site, two to a row even on phones */}
        <ul aria-label={t("listLabel")} className="grid w-full grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
          {materialArchives.map((archive) => (
            <li key={archive.key} className="min-w-0">
              <CardIcon
                title={t(`courses.${archive.key}`)}
                icon={archive.icon}
                href={archive.href}
                // Smaller on phones, where two cards share the row
                size={{ base: "xs", sm: "compact" }}
                className="h-full"
              />
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
