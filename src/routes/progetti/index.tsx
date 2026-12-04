import { createFileRoute } from "@tanstack/react-router"
import { useTranslations } from "use-intl"
import { CONTAINER, CONTENT_HERO, CONTENT_MAIN, CONTENT_SECTIONS } from "@/components/layout/page"
import { Collection } from "@/components/projects/collection"
import { CommunityNews } from "@/components/projects/community-news"
import { Deprecated } from "@/components/projects/deprecated"
import { Upload } from "@/components/projects/upload"
import { Hero } from "@/components/ui/hero"
import { translate } from "@/i18n"
import { pageMeta } from "@/lib/seo"
import { fetchProjects } from "@/queries/functions"

export const Route = createFileRoute("/progetti/")({
  loader: () => fetchProjects(),
  head: ({ match }) => {
    const t = translate(match.context, "progetti")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  component: ProjectsPage,
})

function ProjectsPage() {
  const projects = Route.useLoaderData()
  const t = useTranslations("progetti")

  const news = projects.filter((project) => project.category === "news")
  const general = projects.filter((project) => project.category === "general")
  const deprecated = projects.filter((project) => project.category === "deprecated")

  return (
    <main className={CONTENT_MAIN}>
      <section className={`${CONTAINER} ${CONTENT_HERO}`}>
        <Hero title={t("meta.title")} description={t("meta.description")} />
      </section>
      <div className={CONTENT_SECTIONS}>
        <CommunityNews projects={news} />
        <Collection projects={general} searchable={projects} />
        <Upload />
        <Deprecated projects={deprecated} />
      </div>
    </main>
  )
}
