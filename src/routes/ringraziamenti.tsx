import { createFileRoute } from "@tanstack/react-router"
import { FiCloudOff, FiHeart } from "react-icons/fi"
import { GoLaw } from "react-icons/go"
import { useTranslations } from "use-intl"
import groupPhoto from "@/assets/images/ringraziamenti.webp?img"
import { hasCredits } from "@/components/acknowledgements/directory"
import { AcknowledgementsDirectory } from "@/components/acknowledgements/directory-view"
import { Glass } from "@/components/glass"
import { Image } from "@/components/image"
import { CONTAINER, PAGE_HERO, PAGE_MAIN, SECTION_LEAD, SECTION_TITLE } from "@/components/layout/page"
import { PhotoShapes, type PhotoShapesLayout } from "@/components/shapes"
import { EmptyState } from "@/components/ui/empty-state"
import { Hero } from "@/components/ui/hero"
import { translate } from "@/i18n"
import { pageMeta } from "@/lib/seo"
import { cn } from "@/lib/utils"
import { fetchAcknowledgements } from "@/queries/functions"

export const Route = createFileRoute("/ringraziamenti")({
  // The credits are edited from the admin dashboard (Web › Ringraziamenti), so each request reads the latest ones.
  loader: () => fetchAcknowledgements(),
  pendingComponent: AcknowledgementsPending,
  head: ({ match }) => {
    const t = translate(match.context, "ringraziamenti")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  component: AcknowledgementsPage,
})

const accent = "text-blue-secondary"
const CONSULTING_URL = "https://www.studiocappapometto.it/"

const photoShapes: PhotoShapesLayout = {
  width: 663,
  height: 351,
  shapes: [
    { variant: "small-blue", x: 606, y: 289, w: 354, h: 354 },
    {
      variant: "looper",
      x: 341,
      y: 282,
      w: 778,
      h: 754,
      matrix: [Math.SQRT1_2, -Math.SQRT1_2, Math.SQRT1_2, Math.SQRT1_2],
    },
  ],
}

function AcknowledgementsPage() {
  const t = useTranslations("ringraziamenti")
  const acknowledgements = Route.useLoaderData()

  return (
    <main className={PAGE_MAIN}>
      <section className={cn(CONTAINER, PAGE_HERO)}>
        <Hero title={t("hero.title")} description={t("hero.description")} />
      </section>
      <section
        aria-label={t("intro.label")}
        className={cn(CONTAINER, "grid items-center gap-10 lg:grid-cols-[720fr_663fr] lg:gap-16")}
      >
        <div className={cn(SECTION_LEAD, "flex flex-col gap-4 text-center lg:text-start")}>
          <p>{t("intro.people")}</p>
          <p>
            {t.rich("intro.thanks", {
              accent: (chunks) => <span className={cn("block", accent)}>{chunks}</span>,
              br: () => <br className="sm:hidden" />,
            })}
          </p>
        </div>
        <div className="relative isolate mx-auto aspect-[663/351] w-full max-w-83 sm:max-w-166 lg:max-w-none">
          <Image
            src={groupPhoto}
            alt={t("intro.photoAlt")}
            fill
            priority
            sizes="(min-width: 1440px) 663px, (min-width: 1024px) 45vw, (min-width: 640px) 664px, 332px"
            className="rounded-images lg:rounded-rectangles"
          />
          <PhotoShapes mobile={photoShapes} desktop={photoShapes} />
        </div>
      </section>

      <section aria-labelledby="crediti" className={CONTAINER}>
        <h2 id="crediti" className="sr-only">
          {t("directory.title")}
        </h2>
        {acknowledgements === null ? (
          <EmptyState role="alert" icon={FiCloudOff}>
            {t("directory.error")}
          </EmptyState>
        ) : hasCredits(acknowledgements) ? (
          <AcknowledgementsDirectory data={acknowledgements} />
        ) : (
          <EmptyState icon={FiHeart}>{t("directory.none")}</EmptyState>
        )}
      </section>

      {/* Not a credit from the dashboard: it stays when the directory is empty or the backend is down */}
      <section
        aria-labelledby="consulenza"
        className={cn(CONTAINER, "grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16")}
      >
        <div className="flex flex-col gap-6">
          <h2 id="consulenza" className={cn(SECTION_TITLE, "text-center sm:text-start")}>
            {t("consulting.title")}
          </h2>
          <p className={cn(SECTION_LEAD, "max-w-150 text-center max-sm:mx-auto sm:text-start")}>
            {t("consulting.lead")}
          </p>
        </div>
        <Glass
          className={cn(
            "rounded-rectangles border-edge/50 bg-background-blur p-6 min-[400px]:p-10",
            "mx-auto w-fit lg:mx-0 lg:justify-self-end"
          )}
        >
          <a href={CONSULTING_URL} className={cn("typo-title-large flex items-center gap-4", accent)}>
            <GoLaw className="size-8 shrink-0" aria-hidden />
            <span className="underline underline-offset-4">{t("consulting.studio")}</span>
          </a>
        </Glass>
      </section>
    </main>
  )
}

/** While a client-side navigation loads the credits: the hero, then the directory's panel as placeholder cards */
function AcknowledgementsPending() {
  const t = useTranslations("ringraziamenti")
  return (
    <main className={PAGE_MAIN}>
      <section className={cn(CONTAINER, PAGE_HERO)}>
        <Hero title={t("hero.title")} description={t("hero.description")} />
      </section>
      <section className={CONTAINER} aria-busy="true">
        <output className="sr-only">{t("directory.loading")}</output>
        <div aria-hidden className="flex flex-col gap-3 lg:gap-8">
          <div className="h-72 animate-pulse rounded-rectangles bg-slate-200/60 dark:bg-white/10" />
          <div className="grid gap-3 sm:grid-cols-2 lg:gap-8 xl:grid-cols-3">
            {[0, 1, 2].map((key) => (
              <div key={key} className="h-40 animate-pulse rounded-rectangles bg-slate-200/60 dark:bg-white/10" />
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
