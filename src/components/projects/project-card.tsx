import { FiArrowRight } from "react-icons/fi"
import { useLocale, useTranslations } from "use-intl"
import { localized } from "@/i18n/localized"
import { projectPath } from "@/lib/projects"
import { CardCaption } from "../card-caption"
import {
  getProjectResources,
  type Project,
  platformIcons,
  projectSummary,
  resourceIcons,
  resourceTitle,
} from "./resources"

/**
 * A project in the lists: opens the project page, and names the first way to use or get it, when it has one, or the
 * platform when it downloads for several systems of it (`projectSummary`).
 * The way to use it always has its icon (a monitor for desktop, a globe for the web…). `hideIcons` leaves out the
 * project's own logo and the arrow, `hideLogo` the logo only.
 */
export function ProjectCard({
  project,
  hideIcons = false,
  hideLogo = false,
}: {
  project: Project
  hideIcons?: boolean
  hideLogo?: boolean
}) {
  const t = useTranslations("progetti")
  const locale = useLocale()
  const summary = projectSummary(getProjectResources(project, locale))
  const Icon =
    summary && ("platform" in summary ? platformIcons[summary.platform] : resourceIcons[summary.resource.kind])

  return (
    <CardCaption
      title={project.title}
      caption={localized(project, "description", locale)}
      image={hideIcons || hideLogo ? undefined : (project.logo ?? undefined)}
      href={projectPath(project)}
      opensPage
      className="h-full w-full gap-3 p-6"
      titleClassName="typo-title-large wrap-anywhere text-balance"
      captionClassName="line-clamp-4 text-pretty"
      footer={
        (summary || !hideIcons) && (
          <span className="typo-label-large flex items-center gap-3 pt-3">
            {summary && (
              <span className="flex items-center gap-2 text-text-muted">
                {Icon && <Icon aria-hidden className="size-4 shrink-0" />}
                {"platform" in summary
                  ? t(`platforms.${summary.platform}`)
                  : resourceTitle(t(`resources.${summary.resource.kind}.title`), summary.resource)}
              </span>
            )}
            {!hideIcons && (
              <FiArrowRight aria-hidden className="nudge-right ml-auto size-4 shrink-0 text-blue-secondary" />
            )}
          </span>
        )
      }
    />
  )
}
