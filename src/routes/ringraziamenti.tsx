import { createFileRoute } from "@tanstack/react-router"
import type { IconType } from "react-icons"
import { BiCodeAlt, BiPalette } from "react-icons/bi"
import { FiSettings, FiSmile, FiUsers } from "react-icons/fi"
import { GoLaw } from "react-icons/go"
import { LuMegaphone } from "react-icons/lu"
import { useLocale, useTranslations } from "use-intl"
import groupPhoto from "@/assets/images/ringraziamenti.webp?img"
import { Glass } from "@/components/glass"
import { Image } from "@/components/image"
import { CONTAINER, PAGE_HERO, PAGE_MAIN, SECTION_LEAD, SECTION_STACK, SECTION_TITLE } from "@/components/layout/page"
import { PhotoShapes, type PhotoShapesLayout } from "@/components/shapes"
import { Hero } from "@/components/ui/hero"
import { translate } from "@/i18n"
import { inLocale } from "@/i18n/localized"
import { pageMeta } from "@/lib/seo"
import { cn } from "@/lib/utils"
import { fetchAcknowledgements } from "@/queries/functions"
import type { ApiOutput } from "@/types"

export const Route = createFileRoute("/ringraziamenti")({
  // The credits are edited from the admin dashboard (Web › Riconoscimenti), so each request reads the latest ones.
  loader: () => fetchAcknowledgements(),
  head: ({ match }) => {
    const t = translate(match.context, "ringraziamenti")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  component: AcknowledgementsPage,
})

const sectionTitle = cn(SECTION_TITLE, "text-center sm:text-start")
const sectionLead = cn(SECTION_LEAD, "text-center max-sm:mx-auto sm:text-start")
const glassPanel = "rounded-rectangles border-white/50 bg-background-blur p-6 min-[400px]:p-10"
const accent = "text-blue-secondary dark:text-sky-300"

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

type Acknowledgements = ApiOutput["web"]["acknowledgements"]["getAll"]
/** The English title and detail are read loosely: the backend SDK in use may predate them. */
type Credit = Acknowledgements["projects"][number] & { detailEn?: string | null }
type Group = Acknowledgements["website"][number] & { titleEn?: string }

/** The backend's role group icons, drawn as in the Figma frames. */
const groupIcons = {
  settings: FiSettings,
  palette: BiPalette,
  code: BiCodeAlt,
  smile: FiSmile,
  users: FiUsers,
  megaphone: LuMegaphone,
} satisfies Record<Acknowledgements["website"][number]["icon"], IconType>

function CreditList({ credits, className }: { credits: readonly Credit[]; className: string }) {
  const locale = useLocale()
  return (
    <ul className={cn("grid list-disc gap-x-6 gap-y-4 pl-4", className)}>
      {credits.map(({ id, name, ...credit }) => {
        const detail = inLocale(credit.detail, credit.detailEn, locale)
        return (
          <li key={id} className="min-w-0 pl-0.5 marker:text-blue-secondary dark:marker:text-sky-300">
            <span className="typo-title-medium wrap-break-word block">{name}</span>
            {detail && (
              <span className={cn("typo-label-medium wrap-break-word mt-0.5 block uppercase", accent)}>{detail}</span>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function AcknowledgementsPage() {
  const t = useTranslations("ringraziamenti")
  const locale = useLocale()
  const acknowledgements = Route.useLoaderData()
  // A group or a section without people is not shown.
  const websiteGroups: Group[] = acknowledgements.website.filter((group) => group.entries.length > 0)
  const projectCredits = acknowledgements.projects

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
            sizes="(min-width: 1440px) 663px, (min-width: 1024px) 45vw, (min-width: 640px) 664px, 332px"
            className="rounded-images lg:rounded-rectangles"
          />
          <PhotoShapes mobile={photoShapes} desktop={photoShapes} />
        </div>
      </section>

      {websiteGroups.length > 0 && (
        <section aria-labelledby="nuovo-sito" className={SECTION_STACK}>
          <div className="flex flex-col gap-6">
            <h2 id="nuovo-sito" className={sectionTitle}>
              {t("website.title")}
            </h2>
            <p className={cn(sectionLead, "max-w-200")}>{t("website.lead")}</p>
          </div>
          <Glass className={cn(glassPanel, "flex flex-col gap-10")}>
            {websiteGroups.map(({ id, title, titleEn, icon, entries }) => {
              const Icon = groupIcons[icon] ?? FiSmile
              return (
                <div key={id} className="flex flex-col gap-4">
                  <h3 className={cn("typo-title-large flex items-center gap-2.5 uppercase", accent)}>
                    <Icon className="size-5 shrink-0" aria-hidden />
                    {inLocale(title, titleEn, locale)}
                  </h3>
                  <CreditList credits={entries} className="grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" />
                </div>
              )
            })}
          </Glass>
        </section>
      )}

      {projectCredits.length > 0 && (
        <section aria-labelledby="progetti" className={SECTION_STACK}>
          <div className="flex flex-col gap-6">
            <h2 id="progetti" className={sectionTitle}>
              {t("projects.title")}
            </h2>
            <p className={cn(sectionLead, "max-w-200")}>{t("projects.lead")}</p>
          </div>
          <Glass className={glassPanel}>
            <CreditList credits={projectCredits} className="grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" />
          </Glass>
        </section>
      )}

      <section
        aria-labelledby="consulenza"
        className={cn(CONTAINER, "grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16")}
      >
        <div className="flex flex-col gap-6">
          <h2 id="consulenza" className={sectionTitle}>
            {t("consulting.title")}
          </h2>
          <p className={cn(sectionLead, "max-w-150")}>{t("consulting.lead")}</p>
        </div>
        <Glass className={cn(glassPanel, "mx-auto w-fit lg:mx-0 lg:justify-self-end")}>
          <p className={cn("typo-title-large flex items-center gap-4", accent)}>
            <GoLaw className="size-8 shrink-0" aria-hidden />
            Studio Cappa-Pometto
          </p>
        </Glass>
      </section>
    </main>
  )
}
