import { createFileRoute } from "@tanstack/react-router"
import { PrivacyPolicy } from "@/components/privacy/policy"
import { translate } from "@/i18n"
import { pageMeta, STATIC_PAGE_HEADERS } from "@/lib/seo"

export const Route = createFileRoute("/privacy")({
  head: ({ match }) => {
    const t = translate(match.context, "privacy")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  headers: () => STATIC_PAGE_HEADERS,
  component: PrivacyPolicy,
})
