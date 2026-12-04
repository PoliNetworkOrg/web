import { createFileRoute } from "@tanstack/react-router"
import { translate } from "@/i18n"
import { pageMeta } from "@/lib/seo"

// The list itself is drawn by the /documenti layout, which the viewer opens over
export const Route = createFileRoute("/documenti/")({
  head: ({ match }) => {
    const t = translate(match.context, "documenti")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
})
