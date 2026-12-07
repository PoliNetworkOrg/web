import { FiArrowRight, FiArrowUpRight } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { CardCaption } from "@/components/card-caption"
import { CONTAINER, SECTION_LEAD, SECTION_TITLE } from "@/components/layout/page"
import { Link } from "@/components/link"
import { PeekCarousel } from "@/components/peek-carousel"
import { ProjectCard } from "@/components/projects/project-card"
import type { Project } from "@/components/projects/resources"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Devices } from "./devices"

/** The four tools shown here; `fetchHistoryProjects` matches each by name against the projects from the backend */
const FEATURED = ["rankings", "tol", "poliAule", "webeepSync"] as const

type Featured = { project: Project } | { key: (typeof FEATURED)[number] }

/**
 * Without a match from the backend, a card with the same look as `ProjectCard`, pointing to the collection: four
 * cards are always shown, like everywhere else on the site.
 */
function FallbackCard({ featured }: { featured: (typeof FEATURED)[number] }) {
  const t = useTranslations("storia.projects.featured")
  return (
    <CardCaption
      title={t(`${featured}.title`)}
      caption={t(`${featured}.description`)}
      href="/progetti"
      className="h-full w-full gap-3 p-6"
      titleClassName="typo-title-large wrap-anywhere text-balance"
      captionClassName="line-clamp-4 text-pretty"
      footer={
        <span className="typo-label-large flex items-center gap-3 pt-3">
          <FiArrowRight aria-hidden className="ml-auto size-4 shrink-0 text-blue-secondary" />
        </span>
      }
    />
  )
}

function FeaturedCard({ item }: { item: Featured }) {
  return "project" in item ? <ProjectCard project={item.project} /> : <FallbackCard featured={item.key} />
}

/** `projects`: matches in `FEATURED` order, or `null` if the backend is unavailable. */
export function HistoryProjects({ projects }: { projects: (Project | null)[] | null }) {
  const t = useTranslations("storia.projects")
  const errors = useTranslations("common.errors")
  const featured: Featured[] = FEATURED.map((key, index) => {
    const project = projects?.[index]
    return project ? { project } : { key }
  })
  const key = (item: Featured) => ("project" in item ? String(item.project.id) : item.key)

  return (
    <section className={`${CONTAINER} flex flex-col gap-12 md:gap-16`}>
      <div className="grid items-center gap-12 xl:grid-cols-2 xl:gap-16">
        <div className="flex min-w-0 flex-col items-start gap-6 max-xl:items-center max-xl:text-center">
          <h2 className={SECTION_TITLE}>{t("title")}</h2>
          <p className={cn(SECTION_LEAD, "max-w-160")}>
            {t.rich("lead", { accent: (chunks) => <span className="text-blue-secondary">{chunks}</span> })}
          </p>
          <Button asChild size="lg" className="mt-2">
            <Link href="/progetti">
              {t("cta")} <FiArrowUpRight aria-hidden />
            </Link>
          </Button>
        </div>
        <Devices />
      </div>

      {/* Four in a row, like the projects on the home page; a carousel on phones */}
      {projects === null && <p className="typo-body-large text-center">{errors("projects")}</p>}
      <ul className="hidden auto-rows-fr gap-6 md:grid md:grid-cols-2 xl:grid-cols-4">
        {featured.map((item) => (
          <li key={key(item)} className="min-w-0">
            <FeaturedCard item={item} />
          </li>
        ))}
      </ul>
      <PeekCarousel
        items={featured}
        getKey={key}
        render={(item) => <FeaturedCard item={item} />}
        className="md:hidden"
      />
    </section>
  )
}
