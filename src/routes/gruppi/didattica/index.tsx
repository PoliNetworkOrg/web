import { createFileRoute } from "@tanstack/react-router"
import { useTranslations } from "use-intl"
import { SchoolStep } from "@/components/wizard/school-step"
import { translate } from "@/i18n"
import { pageMeta, STATIC_PAGE_HEADERS } from "@/lib/seo"
import { createStepHref } from "@/utils/step-href"

const stepHref = createStepHref("/gruppi/didattica")

export const Route = createFileRoute("/gruppi/didattica/")({
  head: ({ match }) => {
    const t = translate(match.context, "gruppi.didattica")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  headers: () => STATIC_PAGE_HEADERS,
  component: DidatticaWizard,
})

function DidatticaWizard() {
  const t = useTranslations("gruppi.didattica")
  return <SchoolStep caption={t("caption")} landingHref="/gruppi" stepHref={stepHref} />
}
