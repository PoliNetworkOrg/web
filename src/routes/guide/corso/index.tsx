import { createFileRoute } from "@tanstack/react-router"
import { useTranslations } from "use-intl"
import { SchoolStep } from "@/components/wizard/school-step"
import { translate } from "@/i18n"
import { pageMeta, STATIC_PAGE_HEADERS } from "@/lib/seo"
import { createStepHref } from "@/utils/step-href"

const stepHref = createStepHref("/guide/corso")

export const Route = createFileRoute("/guide/corso/")({
  head: ({ match }) => {
    const t = translate(match.context, "guide.course")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  headers: () => STATIC_PAGE_HEADERS,
  component: GuidesCorsoWizard,
})

function GuidesCorsoWizard() {
  const t = useTranslations("guide.course")
  return <SchoolStep caption={t("caption")} landingHref="/guide" stepHref={stepHref} />
}
