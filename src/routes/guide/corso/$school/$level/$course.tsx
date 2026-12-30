import { createFileRoute, notFound } from "@tanstack/react-router"
import { GuidesResult } from "@/components/guides/guides-result"
import { getLevel, getSchool } from "@/components/wizard/constants"
import { stepNames } from "@/components/wizard/names"
import { type I18nContext, translate } from "@/i18n"
import { missingPage, pageMeta } from "@/lib/seo"
import { fetchCourseExists } from "@/queries/functions"

/** The page's title and description in the page's language; nothing for a school or level that doesn't exist */
function courseMeta(context: I18nContext, params: { school: string; level: string; course: string }) {
  const names = stepNames(context, params)
  if (!names) return {}
  const t = translate(context, "guide.course")
  return {
    title: t("courseMeta.title", { course: names.course }),
    description: t("courseMeta.description", { course: names.course, level: names.level, school: names.school }),
  }
}

export const Route = createFileRoute("/guide/corso/$school/$level/$course")({
  loader: async ({ context, params }) => {
    if (!getSchool(params.school) || !getLevel(params.school, params.level)) throw notFound()
    // A course exists on the site when it has groups. While the backend can't say (null), the page is shown: the
    // guides don't come from the groups, and a 404 would tell search engines the course is gone
    if ((await fetchCourseExists({ data: params })) === false) throw missingPage(courseMeta(context, params))
  },
  head: ({ match, params }) => ({ meta: pageMeta(courseMeta(match.context, params)) }),
  component: GuidesResultPage,
})

function GuidesResultPage() {
  const { school, level, course } = Route.useParams()
  return <GuidesResult school={school} level={level} course={course} />
}
