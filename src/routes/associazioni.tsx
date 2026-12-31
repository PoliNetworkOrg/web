import { createFileRoute } from "@tanstack/react-router"
import { useTranslations } from "use-intl"
import { AssociationsList } from "@/components/associations/associations-list"
import { UpcomingEvents } from "@/components/associations/upcoming-events"
import { CONTAINER, CONTENT_HERO, CONTENT_MAIN } from "@/components/layout/page"
import { Hero } from "@/components/ui/hero"
import { translate } from "@/i18n"
import { pageMeta } from "@/lib/seo"
import { fetchAssociationsPage } from "@/queries/functions"

const single = (value: unknown) => {
  const first = Array.isArray(value) ? value[0] : value
  return first === undefined || first === null || first === "" ? undefined : String(first)
}

export const Route = createFileRoute("/associazioni")({
  loader: () => fetchAssociationsPage(),
  // Built from what the backend and the clock say now: a page preloaded a moment ago is asked for again when it opens
  preloadStaleTime: 0,
  head: ({ match }) => {
    const t = translate(match.context, "associazioni")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  component: AssociationsPage,
})

function AssociationsPage() {
  const { associations, events, portalUrl, now } = Route.useLoaderData()
  const { associazione }: { associazione?: unknown } = Route.useSearch()
  const openId = single(associazione)
  const hasEvents = events.length > 0
  const t = useTranslations("associazioni")

  return (
    <main className={CONTENT_MAIN}>
      <section className={`${CONTAINER} ${CONTENT_HERO}`}>
        <Hero title={t("meta.title")} description={t("heroDescription")} />
      </section>

      {/* Figma's list column: 1200px at 1728 */}
      <section
        aria-labelledby={hasEvents ? "elenco-associazioni" : undefined}
        aria-label={hasEvents ? undefined : t("listLabel")}
        className={CONTAINER}
      >
        <div className="mx-auto w-full max-w-300">
          {hasEvents && (
            <h2 id="elenco-associazioni" className="typo-headline-small mb-6">
              {t("listLabel")}
            </h2>
          )}
          <AssociationsList associations={associations} openId={openId} />
          <p className="mt-10 text-center">
            {t.rich("portal", {
              link: (chunks) => (
                <a className="text-blue-secondary underline underline-offset-4" href={portalUrl}>
                  {chunks}
                </a>
              ),
            })}
          </p>
        </div>
      </section>

      {hasEvents && (
        <section aria-labelledby="prossimi-eventi" className={CONTAINER}>
          <div className="mx-auto mt-12 w-full max-w-300">
            <h2 id="prossimi-eventi" className="typo-headline-small mb-6">
              {t("events.title")}
            </h2>
            <UpcomingEvents events={events} now={now} />
          </div>
        </section>
      )}
    </main>
  )
}
