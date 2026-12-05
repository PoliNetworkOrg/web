import { useTranslations } from "use-intl"
import { RevealGroup } from "@/components/reveal"
import { SECTION_LEAD, SECTION_STACK, SECTION_TITLE } from "../layout/page"
import { ProjectList, ProjectsEmpty } from "./project-list"
import type { Project } from "./resources"

export function Deprecated({ projects }: { projects: Project[] }) {
  const t = useTranslations("progetti.deprecated")
  return (
    <RevealGroup as="section" aria-labelledby="deprecati-title" className={SECTION_STACK}>
      <div className="flex flex-col gap-4 max-lg:items-center max-lg:text-center">
        <h2 id="deprecati-title" className={SECTION_TITLE}>
          {t("title")}
        </h2>
        <p className={`${SECTION_LEAD} max-w-200`}>{t("lead")}</p>
      </div>
      <ProjectList projects={projects} initialCount={8} empty={<ProjectsEmpty>{t("empty")}</ProjectsEmpty>} />
    </RevealGroup>
  )
}
