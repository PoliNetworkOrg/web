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

        <div className="flex w-full flex-col items-center gap-8 md:gap-10">
          {/* One card per degree programme: each leads to its archive, a GitLab repository, so it leaves the site.
              Large cards with the gradient icon from sm up; phones get them in a row, as the matricole resources */}
          <ul aria-label={t("listLabel")} className="hidden w-full gap-6 sm:grid sm:grid-cols-2 lg:grid-cols-3">
            {materialArchives.map((archive) => (
              <li key={archive.key} className="flex min-w-0">
                <CardIcon
                  title={t(`courses.${archive.key}`)}
                  icon={archive.icon}
                  href={archive.href}
                  size="sm"
                  className="h-full"
                />
              </li>
            ))}
          </ul>
          <ul aria-label={t("listLabel")} className="grid w-full gap-3 sm:hidden">
            {materialArchives.map((archive) => (
              <li key={archive.key} className="min-w-0">
                <CardIcon
                  title={t(`courses.${archive.key}`)}
                  icon={archive.icon}
                  href={archive.href}
                  align="inline"
                  size="inline"
                />
              </li>
            ))}
          </ul>
          <p className="typo-body-medium max-w-2xl text-balance text-center text-text-secondary">{t("note")}</p>
        </div>
      </section>
    </main>
  )
}
