import { createFileRoute } from "@tanstack/react-router"
import { ExtraGroups } from "@/components/groups/extra-groups"
import { translate } from "@/i18n"
import { pageMeta } from "@/lib/seo"
import { fetchExtraGroups } from "@/queries/functions"

export const Route = createFileRoute("/gruppi/extra")({
  loader: () => fetchExtraGroups(),
  head: ({ match }) => {
    const t = translate(match.context, "gruppi.extra")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  component: ExtraGroupsPage,
})

function ExtraGroupsPage() {
  const { groups, unavailable } = Route.useLoaderData()
  return <ExtraGroups groups={groups} unavailable={unavailable} />
}
