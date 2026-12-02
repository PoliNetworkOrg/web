import { Highlight } from "../collabora/section"
import { SECTION_LEAD, SECTION_STACK, SECTION_TITLE } from "../layout/page"
import { ProjectList, ProjectsEmpty } from "./project-list"
import type { Project } from "./resources"

export function CommunityNews({ projects }: { projects: Project[] }) {
  return (
    <section aria-labelledby="novita-title" className={SECTION_STACK}>
      <div className="flex flex-col gap-4 max-lg:items-center max-lg:text-center">
        <h2 id="novita-title" className={SECTION_TITLE}>
          Le novità della community
        </h2>
        <p className={SECTION_LEAD}>Rimani aggiornato sulle idee appena condivise dagli studenti del Politecnico.</p>
      </div>
      <ProjectList
        projects={projects}
        empty={
          <ProjectsEmpty>
            Nessuna novità al momento. Hai un’idea? <Highlight>Proponila</Highlight> qui sotto.
          </ProjectsEmpty>
        }
      />
    </section>
  )
}
