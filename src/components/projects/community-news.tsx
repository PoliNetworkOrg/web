import { useTranslations } from "use-intl"
import { RevealGroup } from "@/components/reveal"
import { Highlight } from "../collabora/section"
import { SECTION_LEAD, SECTION_STACK, SECTION_TITLE } from "../layout/page"
import { ProjectList, ProjectsEmpty } from "./project-list"
import type { Project } from "./resources"

export function CommunityNews({ projects }: { projects: Project[] }) {
  const t = useTranslations("progetti.news")
  return (
    <RevealGroup as="section" aria-labelledby="novita-title" className={SECTION_STACK}>
      <div className="flex flex-col gap-4 max-lg:items-center max-lg:text-center">
        <h2 id="novita-title" className={SECTION_TITLE}>
          {t("title")}
        </h2>
        <p className={SECTION_LEAD}>{t("lead")}</p>
      </div>
      <ProjectList
        projects={projects}
        empty={
          <ProjectsEmpty>{t.rich("empty", { highlight: (chunks) => <Highlight>{chunks}</Highlight> })}</ProjectsEmpty>
        }
      />
    </RevealGroup>
  )
}
