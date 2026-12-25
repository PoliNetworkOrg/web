import { createFileRoute, redirect } from "@tanstack/react-router"
import { FiArrowLeft, FiArrowUpRight } from "react-icons/fi"
import { useLocale, useTranslations } from "use-intl"
import { Glass } from "@/components/glass"
import { GradientIcon } from "@/components/gradient-icon"
import { ClosingCta } from "@/components/layout/closing-cta"
import {
  CONTAINER,
  CONTENT_HERO,
  CONTENT_MAIN,
  CONTENT_SECTIONS,
  SECTION_LEAD,
  SECTION_STACK,
  SECTION_TITLE,
} from "@/components/layout/page"
import { Link } from "@/components/link"
import { getProjectResources, resourceIcons, resourceTitle } from "@/components/projects/resources"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardTitle } from "@/components/ui/card"
import { translate } from "@/i18n"
import { localized } from "@/i18n/localized"
import { projectKey, projectPath } from "@/lib/projects"
import { missingPage, pageMeta } from "@/lib/seo"
import { cn } from "@/lib/utils"
import { fetchProject } from "@/queries/functions"
import { titleOf } from "@/utils/page-transition"

const CATEGORIES = ["news", "general", "deprecated"] as const
const SEARCH_PROJECTS = ["webeepsync", "the-tol-project", "graduatorie-polimi"] as const

export const Route = createFileRoute("/progetti/$slug")({
  loader: async ({ params, context }) => {
    const key = projectKey(params.slug)
    const project = key && (await fetchProject({ data: key }))
    if (!key || !project) throw missingPage({ title: translate(context, "progetti")("project.notFound") })
    // The pages were named by id before the slugs (`/progetti/17`): links already shared and indexed move for good
    if ("id" in key) throw redirect({ to: "/progetti/$slug", params: { slug: project.slug }, statusCode: 301 })
    return project
  },
  head: ({ loaderData: project, match }) => {
    if (!project) return { meta: [] }
    const slug = SEARCH_PROJECTS.find((slug) => slug === project.slug)
    if (!slug) {
      return {
        meta: pageMeta({ title: project.title, description: localized(project, "description", match.context.locale) }),
      }
    }
    const t = translate(match.context, "progetti")
    return { meta: pageMeta({ title: t(`search.${slug}.title`), description: t(`search.${slug}.description`) }) }
  },
  component: ProjectPage,
})

function ProjectPage() {
  const project = Route.useLoaderData()
  const t = useTranslations("progetti")
  const locale = useLocale()
  const resources = getProjectResources(project, locale)

  return (
    <main className={CONTENT_MAIN}>
      <section className={`${CONTAINER} ${CONTENT_HERO} flex flex-col gap-6`}>
        <Link
          href="/progetti"
          className="typo-body-medium flex w-fit items-center gap-2 rounded-sm text-blue-secondary underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-blue-secondary"
        >
          <FiArrowLeft aria-hidden className="nudge-left size-4 shrink-0" /> {t("project.allProjects")}
        </Link>
        <Glass className="rounded-rectangles border-white/50 bg-background-blur p-6 text-center sm:p-12 md:text-start">
          <div className="flex min-w-0 flex-col gap-4">
            {CATEGORIES.includes(project.category) && (
              <p className="typo-label-large text-blue-secondary">{t(`project.categories.${project.category}`)}</p>
            )}
            <h1
              {...titleOf(projectPath(project))}
              className={cn(SECTION_TITLE, "wrap-anywhere w-fit self-center md:self-start")}
            >
              {project.title}
            </h1>
            <p className={cn(SECTION_LEAD, "wrap-anywhere max-w-200")}>{localized(project, "description", locale)}</p>
          </div>
        </Glass>
      </section>

      <div className={CONTENT_SECTIONS}>
        {resources.length > 0 && (
          <section aria-labelledby="risorse-title" className={SECTION_STACK}>
            <div className="flex flex-col gap-4 text-center md:text-start">
              <h2 id="risorse-title" className={SECTION_TITLE}>
                {t("project.usage.title")}
              </h2>
              <p className={SECTION_LEAD}>
                {resources.length > 1 ? t("project.usage.leadMany") : t("project.usage.leadOne")}
              </p>
            </div>
            <ul
              className={cn(
                "grid gap-6",
                resources.length > 1 && "md:grid-cols-2",
                resources.length > 2 && "xl:grid-cols-3"
              )}
            >
              {resources.map((resource) => {
                const Icon = resourceIcons[resource.kind]
                const external = resource.href.startsWith("http")
                return (
                  <li key={resource.key} className="min-w-0">
                    <Card
                      className={cn(
                        "h-full w-full gap-6 border-white/50 p-6 md:p-8",
                        resources.length === 1 && "md:flex-row md:items-center md:justify-between md:gap-8"
                      )}
                    >
                      <div className="flex min-w-0 items-start gap-4">
                        <GradientIcon icon={Icon} className="size-10 shrink-0" />
                        <div className="flex min-w-0 flex-col gap-2">
                          <CardTitle className="typo-headline-small text-balance">
                            {resourceTitle(t(`resources.${resource.kind}.title`), resource)}
                          </CardTitle>
                          <CardContent className="typo-body-large text-pretty">
                            {t(`resources.${resource.kind}.description`)}
                          </CardContent>
                        </div>
                      </div>
                      <Button
                        asChild
                        size="lg"
                        className={cn("mt-auto w-full shrink-0 sm:w-fit", resources.length === 1 && "md:mt-0")}
                      >
                        <a
                          href={resource.href}
                          target={external ? "_blank" : undefined}
                          rel={external ? "noopener noreferrer" : undefined}
                        >
                          {resource.label
                            ? `${t(`resources.${resource.kind}.cta`)} (${resource.label})`
                            : t(`resources.${resource.kind}.cta`)}
                          <FiArrowUpRight aria-hidden className="nudge-out" />
                        </a>
                      </Button>
                    </Card>
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        <ClosingCta
          title={t("project.more.title")}
          lead={t("project.more.lead")}
          action={
            <Button asChild size="lg" className="w-full sm:w-fit">
              <Link href="/progetti">
                {t("project.allProjects")} <FiArrowUpRight aria-hidden className="nudge-out" />
              </Link>
            </Button>
          }
        />
      </div>
    </main>
  )
}
