import { createFileRoute, notFound } from "@tanstack/react-router"
import { getSchool } from "@/components/wizard/constants"
import { LevelStep } from "@/components/wizard/level-step"
import { schoolName } from "@/components/wizard/names"
import { translate } from "@/i18n"
import { DYNAMIC_PAGE_HEADERS, pageMeta } from "@/lib/seo"
import { createStepHref } from "@/utils/step-href"

const stepHref = createStepHref("/gruppi/didattica")

export const Route = createFileRoute("/gruppi/didattica/$school/")({
  loader: ({ params }) => {
    if (!getSchool(params.school)) throw notFound()
  },
  head: ({ match, params }) => {
    const school = schoolName(match.context, params.school)
    if (!school) return {}
    const t = translate(match.context, "gruppi.didattica")
    return { meta: pageMeta({ title: school, description: t("schoolMeta.description", { school }) }) }
  },
  headers: () => DYNAMIC_PAGE_HEADERS,
  component: LevelPage,
})

function LevelPage() {
  const { school } = Route.useParams()
  return <LevelStep school={school} landingHref="/gruppi" stepHref={stepHref} />
}
