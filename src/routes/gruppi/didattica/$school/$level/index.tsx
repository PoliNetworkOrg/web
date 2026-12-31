import { createFileRoute, notFound } from "@tanstack/react-router"
import { getLevel, getSchool } from "@/components/wizard/constants"
import { CourseStep } from "@/components/wizard/course-step"
import { stepNames } from "@/components/wizard/names"
import { translate } from "@/i18n"
import { pageMeta } from "@/lib/seo"
import { fetchCourses } from "@/queries/functions"
import { createStepHref } from "@/utils/step-href"

const stepHref = createStepHref("/gruppi/didattica")

/**
 * A filter as the URL has it. Anything is kept as text, so an unexpected value (a number, the parameter repeated)
 * filters every course out instead of being silently dropped.
 */
const filter = (value: unknown) => (value === undefined || value === "" ? undefined : String(value))

export const Route = createFileRoute("/gruppi/didattica/$school/$level/")({
  loader: ({ params }) => {
    if (!getSchool(params.school) || !getLevel(params.school, params.level)) throw notFound()
    return fetchCourses({ data: params })
  },
  head: ({ match, params }) => {
    const names = stepNames(match.context, params)
    if (!names) return {}
    const t = translate(match.context, "gruppi.didattica")
    return {
      meta: pageMeta({
        title: t("levelMeta.title", { level: names.level, school: names.school }),
        description: t("levelMeta.description", { level: names.levelInSentence, school: names.school }),
      }),
    }
  },
  component: CoursePage,
})

function CoursePage() {
  const { school, level } = Route.useParams()
  // Read as they are: validating the search would make the router redirect any URL it would write differently
  const { campus, lang }: { campus?: unknown; lang?: unknown } = Route.useSearch()
  const { courses, unavailable } = Route.useLoaderData()
  return (
    <CourseStep
      school={school}
      level={level}
      campus={filter(campus)}
      lang={filter(lang)}
      courses={courses}
      unavailable={unavailable}
      landingHref="/gruppi"
      stepHref={stepHref}
    />
  )
}
