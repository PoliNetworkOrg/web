import { notFound } from "@tanstack/react-router"
import { FiChevronRight, FiCloudOff, FiSearch } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { CardCourse } from "@/components/card-course"
import { Link } from "@/components/link"
import { EmptyState } from "@/components/ui/empty-state"
import { getLevel, getSchool } from "@/components/wizard/constants"
import { CourseFilters, type FilterOption } from "@/components/wizard/course-filters"
import { WizardShell } from "@/components/wizard/wizard-shell"
import {
  CAMPUS_FACETS,
  campusFacet,
  campusLabel,
  humanizeSlug,
  isKnownFacet,
  LANGUAGE_FACETS,
  languageFacet,
  languageLabel,
} from "@/utils/labels"
import type { StepHrefBuilder } from "@/utils/step-href"

/** A course of the level with the facets (campus, language…) its groups carry, as `fetchCourses` returns it */
type Course = { slug: string; facets: string[] }

function facetOptions<Facet extends string>(
  courses: Course[],
  known: readonly Facet[],
  label: (facet: Facet) => string
) {
  const values = new Set<Facet>()
  for (const { facets } of courses) {
    for (const facet of facets) {
      if (isKnownFacet(facet, known)) values.add(facet)
    }
  }
  return [...values].sort().map((value) => ({ value, label: label(value) }) satisfies FilterOption)
}

export function CourseStep({
  school: schoolSlug,
  level,
  campus,
  lang,
  courses,
  unavailable = false,
  landingHref,
  stepHref,
}: {
  school: string
  level: string
  campus?: string
  lang?: string
  /** Every course of the level, sorted by slug */
  courses: Course[]
  /** The backend couldn't be asked: `courses` is empty, and the page says why */
  unavailable?: boolean
  landingHref: string
  stepHref: StepHrefBuilder
}) {
  const t = useTranslations("gruppi")
  const school = getSchool(schoolSlug)
  const currentLevel = getLevel(schoolSlug, level)
  // The route's loader has already answered 404 for an unknown school or level
  if (!school || !currentLevel) throw notFound()

  const campusOptions = facetOptions(courses, CAMPUS_FACETS, (facet) => t(campusLabel(facet)))
  const languageOptions = facetOptions(courses, LANGUAGE_FACETS, (facet) => t(languageLabel(facet)))

  const shown = courses.filter(({ facets }) => {
    if (campus && !facets.includes(campus)) return false
    if (lang && !facets.includes(lang)) return false
    return true
  })

  return (
    <WizardShell
      activeStep={2}
      title={t("wizard.course.title")}
      caption={t("wizard.course.caption", { level: t(`levels.${currentLevel.key}.inSentence`) })}
      captionPosition="above"
      backHref={stepHref({ school: schoolSlug })}
      closeHref={landingHref}
      action={
        campusOptions.length > 0 || languageOptions.length > 0 ? (
          <CourseFilters campuses={campusOptions} languages={languageOptions} />
        ) : undefined
      }
    >
      <div className="flex flex-col gap-3">
        {unavailable ? (
          <EmptyState icon={FiCloudOff}>{t("unavailable")}</EmptyState>
        ) : (
          shown.length === 0 && <EmptyState icon={FiSearch}>{t("wizard.course.empty")}</EmptyState>
        )}
        {shown.map(({ slug: course, facets }) => {
          const courseCampus = campusFacet(facets)
          const courseLanguage = languageFacet(facets)
          return (
            <Link
              key={course}
              href={stepHref({ school: schoolSlug, level, course })}
              data-course-option
              className="press-feedback block rounded-rectangles outline-none focus-visible:ring-2 focus-visible:ring-blue-secondary"
            >
              <CardCourse
                courseName={humanizeSlug(course)}
                location={courseCampus ? t(campusLabel(courseCampus)) : undefined}
                language={courseLanguage ? t(languageLabel(courseLanguage)) : undefined}
                iconSelect={FiChevronRight}
              />
            </Link>
          )
        })}
      </div>
    </WizardShell>
  )
}
