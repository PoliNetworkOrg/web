import { createFileRoute } from "@tanstack/react-router"
import { GeneralGuides } from "@/components/guides/general-guides"
import { translate } from "@/i18n"
import { pageMeta, STATIC_PAGE_HEADERS } from "@/lib/seo"

export const Route = createFileRoute("/guide/generali")({
  head: ({ match }) => {
    const t = translate(match.context, "guide.general")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  headers: () => STATIC_PAGE_HEADERS,
  component: GuidesGeneraliPage,
})

function GuidesGeneraliPage() {
  return <GeneralGuides />
}
