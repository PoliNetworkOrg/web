import { FiArrowRight } from "react-icons/fi"
import { useLocale, useTranslations } from "use-intl"
import { localized } from "@/i18n/localized"
import { CardCaption } from "../card-caption"
import { getProjectResources, type Project, resourceIcons, resourceTitle } from "./resources"

/** A project in the lists: opens the project page, and names the first way to use or get it, when it has one. */
export function ProjectCard({ project, hideIcons = false }: { project: Project; hideIcons?: boolean }) {
  const t = useTranslations("progetti.resources")
  const locale = useLocale()
  const [resource] = getProjectResources(project, locale)
  const Icon = !hideIcons && resource && resourceIcons[resource.kind]

  return (
    <CardCaption
      title={project.title}
      caption={localized(project, "description", locale)}
      image={hideIcons ? undefined : (project.logo ?? undefined)}
      href={`/progetti/${project.id}`}
      className="h-full w-full gap-3 p-6"
      titleClassName="typo-title-large wrap-anywhere text-balance"
      captionClassName="line-clamp-4 text-pretty"
      footer={
        (resource || !hideIcons) && (
          <span className="typo-label-large flex items-center gap-3 pt-3">
            {resource && (
              <span className="flex items-center gap-2 text-slate-600">
                {Icon && <Icon aria-hidden className="size-4 shrink-0" />}
                {resourceTitle(t(`${resource.kind}.title`), resource)}
              </span>
            )}
            {!hideIcons && <FiArrowRight aria-hidden className="ml-auto size-4 shrink-0 text-blue-secondary" />}
          </span>
        )
      }
    />
  )
}
