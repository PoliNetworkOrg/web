import { FiArrowUpRight } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { CONTAINER } from "@/components/layout/page"
import { Link } from "@/components/link"
import { PeekCarousel } from "@/components/peek-carousel"
import { ProjectCard } from "@/components/projects/project-card"
import type { Project } from "@/components/projects/resources"
import { Reveal } from "@/components/reveal"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** `featured`: the first four live projects, in the order set from the admin dashboard (see `fetchFeaturedProjects`) */
export function Projects({ featured }: { featured: Project[] }) {
  const t = useTranslations("home.projects")
  return (
    <section
      className={cn(
        CONTAINER,
        "grid grid-cols-1 gap-y-6 py-14 sm:gap-y-8 sm:py-24 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] xl:gap-x-16 xl:gap-y-10 xl:py-32"
      )}
    >
      <Reveal
        as="h2"
        className="typo-display-fluid-extralarge text-center text-gradient-grey xl:col-span-2 xl:text-start"
      >
        {t("title")}
      </Reveal>

      <Reveal delay={0.1} className="flex flex-col items-center gap-8 text-center xl:items-start xl:text-start">
        <p className="typo-body-large hidden max-w-xl sm:block">{t("description")}</p>
        <p className="typo-body-large max-w-lg sm:hidden">{t("descriptionShort")}</p>
        <Button variant="primary" size="lg" className="w-fit" asChild>
          <Link href="/progetti">
            {t("cta")}
            <FiArrowUpRight />
          </Link>
        </Button>
      </Reveal>

      {/* On the home the cards show no project logos */}
      {featured.length > 0 && (
        <div className="mx-auto flex w-full min-w-0 max-w-4xl flex-col gap-4 pt-8 xl:max-w-none xl:pt-0">
          <ul className="hidden w-full auto-rows-fr gap-6 md:grid md:grid-cols-2">
            {featured.map((project, i) => (
              <Reveal as="li" key={project.id} delay={0.1 + i * 0.1} className="min-w-0">
                <ProjectCard project={project} hideLogo />
              </Reveal>
            ))}
          </ul>

          <PeekCarousel
            items={featured}
            getKey={(project) => project.id}
            render={(project) => <ProjectCard project={project} hideLogo />}
            className="md:hidden"
          />
        </div>
      )}
    </section>
  )
}
