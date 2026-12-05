import { createFileRoute } from "@tanstack/react-router"
import { useTranslations } from "use-intl"
import { AssociationFilters } from "@/components/associations/association-filters"
import { AssociationsList } from "@/components/associations/associations-list"
import { UpcomingEvents } from "@/components/associations/upcoming-events"
import { CONTAINER, CONTENT_HERO, CONTENT_MAIN, EMPTY_STATE } from "@/components/layout/page"
import { Hero } from "@/components/ui/hero"
import { translate } from "@/i18n"
import { pageMeta } from "@/lib/seo"
import { fetchAssociationsPage } from "@/queries/functions"

/** A filter as the URL has it: the first value when repeated, nothing when empty */
const single = (value: unknown) => {
  const first = Array.isArray(value) ? value[0] : value
  return first === undefined || first === null || first === "" ? undefined : String(first)
}

export const Route = createFileRoute("/associazioni")({
  // The filters live in the URL (`?corso=…&sede=…`) and are applied on the server. Read as they are: validating the
  // search would make the router redirect any URL it would write differently
  loaderDeps: ({ search }: { search: { corso?: unknown; sede?: unknown } }) => ({
    programme: single(search.corso),
    campus: single(search.sede),
  }),
  loader: ({ deps, context }) => fetchAssociationsPage({ data: { ...deps, locale: context.locale } }),
  head: ({ match }) => {
    const t = translate(match.context, "associazioni")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  component: AssociationsPage,
})

function AssociationsPage() {
  const { total, shown, options, events, portalUrl } = Route.useLoaderData()
  const { associazione }: { associazione?: unknown } = Route.useSearch()
  const filters = Route.useLoaderDeps()
  const openId = single(associazione)
  const t = useTranslations("associazioni")

  return (
    <main className={CONTENT_MAIN}>
      <section className={`${CONTAINER} ${CONTENT_HERO}`}>
        <Hero title={t("meta.title")} description={t("meta.description")} />
      </section>

      {events.length > 0 && (
        <section aria-labelledby="prossimi-eventi" className={CONTAINER}>
          <div className="mx-auto mb-12 w-full max-w-300">
            <h2 id="prossimi-eventi" className="typo-headline-small mb-6">
              {t("events.title")}
            </h2>
            <UpcomingEvents events={events} />
          </div>
        </section>
      )}

      {/* Figma's list column: 1200px at 1728 */}
      <section aria-label={t("listLabel")} className={CONTAINER}>
        <div className="mx-auto w-full max-w-300">
          {(options.programmes.length > 0 || options.campuses.length > 0) && (
            <div className="mb-8">
              <AssociationFilters programmes={options.programmes} campuses={options.campuses} />
            </div>
          )}
          {total > 0 && shown.length === 0 ? (
            <p className={EMPTY_STATE}>{t("filters.noMatch")}</p>
          ) : (
            // Remounted when the filters change: the accordion keeps its open item in state, which may be filtered out
            <AssociationsList
              key={`${filters.programme ?? ""}|${filters.campus ?? ""}`}
              associations={shown}
              openId={openId}
            />
          )}
          <p className="mt-10 text-center">
            {t.rich("portal", {
              link: (chunks) => (
                <a className="underline underline-offset-4" href={portalUrl}>
                  {chunks}
                </a>
              ),
            })}
          </p>
        </div>
      </section>
    </main>
  )
}
