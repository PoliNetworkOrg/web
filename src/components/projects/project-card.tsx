import { FiArrowRight } from "react-icons/fi"
import { useLocale, useTranslations } from "use-intl"
import { localized } from "@/i18n/localized"
import { CardCaption } from "../card-caption"
import { getProjectResources, type Project, resourceIcons } from "./resources"

/** A project in the lists: opens the project page, and says what it offers there when the project has a link. */
export function ProjectCard({ project }: { project: Project }) {
  const t = useTranslations("progetti.resources")
  const locale = useLocale()
  const [resource] = getProjectResources(project)
  const Icon = resource && resourceIcons[resource.kind]

  return (
    <CardCaption
      title={project.title}
      caption={localized(project, "description", locale)}
      image={project.logo ?? undefined}
      href={`/progetti/${project.id}`}
      className="h-full w-full gap-3 p-6"
      titleClassName="typo-title-large wrap-anywhere text-balance"
      captionClassName="line-clamp-4 text-pretty"
      footer={
        <span className="typo-label-large flex items-center gap-3 pt-3">
          {resource && Icon && (
            <span className="flex items-center gap-2 text-slate-600">
              <Icon aria-hidden className="size-4 shrink-0" />
              {t(`${resource.kind}.title`)}
            </span>
          )}
          <FiArrowRight aria-hidden className="ml-auto size-4 shrink-0 text-blue-secondary" />
        </span>
      }
    />
  )
}
