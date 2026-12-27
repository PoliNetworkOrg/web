import { createFileRoute } from "@tanstack/react-router"
import { FiArrowLeft, FiDownload } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { CardSplit } from "@/components/card-split"
import { LanguageToggle } from "@/components/language/language-switch"
import { CONTAINER } from "@/components/layout/page"
import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"
import { translate } from "@/i18n"
import { pageMeta } from "@/lib/seo"
import { cn } from "@/lib/utils"
import { fetchGuidaMatricolaView } from "@/queries/functions"

export const Route = createFileRoute("/matricole/guida")({
  loader: ({ context }) => fetchGuidaMatricolaView({ data: { locale: context.locale } }),
  head: ({ match }) => {
    const t = translate(match.context, "matricole.guida")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  component: GuidaMatricolaPage,
})

function GuidaMatricolaPage() {
  const guida = Route.useLoaderData()
  const t = useTranslations("matricole.guida")

  return (
    // Standalone page (no header or footer, see `HIDDEN_ROUTES`): the content stays centered on screen, with the
    // shared gutters. The vertical padding keeps it off the edges on short landscape screens.
    <main className={cn(CONTAINER, "flex min-h-svh flex-col items-center justify-center gap-10 py-16 sm:gap-12")}>
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
        <Link
          href="/matricole"
          className="typo-body-medium flex w-fit items-center gap-2 rounded-sm text-blue-secondary underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-blue-secondary"
        >
          <FiArrowLeft aria-hidden className="nudge-left size-4 shrink-0" /> {t("back")}
        </Link>
        <LanguageToggle />
      </div>
      {/* Not Hero: this page has no header, and Hero's spacing would push the download below the fold on phones */}
      <div className="flex flex-col items-center gap-4 text-center sm:gap-6">
        <h1 className="typo-display-fluid-extralarge text-balance pb-2 text-gradient-grey">{t("title")}</h1>
        <p className="typo-title-medium sm:typo-headline-small max-w-2xl text-balance">{t("lead")}</p>
      </div>
      <CardSplit
        textPrimary={guida.version}
        textSecondary={t("version")}
        textSecondarySmall={t("releasedOn", { date: guida.releasedOn })}
        action={
          <Button asChild size="icon-lg" aria-label={t("download")}>
            <a href={guida.url} download>
              <FiDownload />
            </a>
          </Button>
        }
      />
    </main>
  )
}
