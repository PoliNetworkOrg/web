import { type ReactNode, useId, useState } from "react"
import { FiArrowDown, FiArrowUp, FiFolder } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { EmptyState } from "@/components/ui/empty-state"
import { cn } from "@/lib/utils"
import { CardDeck } from "../card-deck"
import { Button } from "../ui/button"
import { ProjectCard } from "./project-card"
import type { Project } from "./resources"

/**
 * Cards keep a readable width at every viewport (16rem min, one fr max), so the column count follows the space
 * instead of jumping at fixed breakpoints. On phones the list becomes a carousel with the next card peeking in.
 */
export function ProjectList({
  projects,
  initialCount,
  empty,
}: {
  projects: Project[]
  /** Show only this many cards on larger screens until expanded. */
  initialCount?: number
  empty: ReactNode
}) {
  const t = useTranslations("progetti.list")
  const [expanded, setExpanded] = useState(false)
  const gridId = useId()

  if (projects.length === 0) return empty

  const collapsible = initialCount !== undefined && projects.length > initialCount
  const visible = collapsible && !expanded ? projects.slice(0, initialCount) : projects

  return (
    <>
      <div className="hidden flex-col items-center gap-12 md:flex">
        <ul id={gridId} className="grid w-full grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] gap-6">
          {visible.map((project, index) => (
            <li
              key={project.id}
              // The cards that "show all" adds rise in one after the other. It is the card itself that fades in: a faded
              // parent would cut its glass off from the page
              className={cn("min-w-0", expanded && index >= (initialCount ?? 0) && "*:animate-join")}
              style={{ "--join": index - (initialCount ?? 0) } as React.CSSProperties}
            >
              <ProjectCard project={project} hideIcons />
            </li>
          ))}
        </ul>
        {collapsible && (
          <Button
            type="button"
            variant="primary"
            size="lg"
            aria-expanded={expanded}
            aria-controls={gridId}
            onClick={() => setExpanded((previous) => !previous)}
          >
            {expanded ? t("showLess") : t("showAll", { count: projects.length })}
            {expanded ? (
              <FiArrowUp aria-hidden="true" className="nudge-up" />
            ) : (
              <FiArrowDown aria-hidden="true" className="nudge-down" />
            )}
          </Button>
        )}
      </div>

      <CardDeck
        items={projects}
        getKey={(project) => project.id}
        render={(project) => <ProjectCard project={project} hideIcons />}
        className="md:hidden"
      />
    </>
  )
}

/** Shown in place of an empty list: says so plainly and points to the one thing the reader can do about it. */
export function ProjectsEmpty({ children }: { children: ReactNode }) {
  return <EmptyState icon={FiFolder}>{children}</EmptyState>
}
