import { createFileRoute, notFound } from "@tanstack/react-router"
import { GroupsResult } from "@/components/groups/groups-result"
import { getLevel, getSchool } from "@/components/wizard/constants"
import { stepNames } from "@/components/wizard/names"
import { type I18nContext, translate } from "@/i18n"
import { missingPage, pageMeta } from "@/lib/seo"
import { fetchCourseGroups } from "@/queries/functions"

/** The page's title and description in the page's language; nothing for a school or level that doesn't exist */
function courseMeta(context: I18nContext, params: { school: string; level: string; course: string }) {
  const names = stepNames(context, params)
  if (!names) return {}
  const t = translate(context, "gruppi.didattica")
  return {
    title: t("courseMeta.title", { course: names.course }),
    description: t("courseMeta.description", { course: names.course, level: names.level, school: names.school }),
  }
}

export const Route = createFileRoute("/gruppi/didattica/$school/$level/$course")({
  loader: async ({ context, params }) => {
    if (!getSchool(params.school) || !getLevel(params.school, params.level)) throw notFound()
    // A course exists on the site when it has groups
    const groups = await fetchCourseGroups({ data: params })
    if (!groups) throw missingPage(courseMeta(context, params))
    return groups
  },
  head: ({ match, params }) => ({ meta: pageMeta(courseMeta(match.context, params)) }),
  component: GroupsResultPage,
})

function GroupsResultPage() {
  const { school, level, course } = Route.useParams()
  return <GroupsResult school={school} level={level} course={course} groups={Route.useLoaderData()} />
}
