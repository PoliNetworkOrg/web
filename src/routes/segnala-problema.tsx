import { createFileRoute } from "@tanstack/react-router"
import { useTranslations } from "use-intl"
import { FLOW_MAIN, FlowHeader } from "@/components/layout/flow-header"
import { ProblemReportForm } from "@/components/problem-report/form"
import type { ReportState } from "@/components/problem-report/schema"
import { submitProblemReport } from "@/components/problem-report/submit.server"
import { translate } from "@/i18n"
import { splitLocalePath } from "@/i18n/config"
import { DYNAMIC_PAGE_HEADERS, pageMeta, STATIC_PAGE_HEADERS } from "@/lib/seo"

const idle: ReportState = { status: "idle" }

export const Route = createFileRoute("/segnala-problema")({
  server: {
    handlers: {
      // Without JavaScript the form posts here: the report is handled, then the page is rendered with its outcome
      // (the confirmation, or the form with the errors and what the person wrote).
      POST: async ({ request, next }) => {
        // Browsers send `Origin` with a form post: one from another site is not the person using this form
        const origin = request.headers.get("origin")
        if (origin && new URL(origin).host !== (request.headers.get("x-forwarded-host") ?? request.headers.get("host")))
          return new Response("Forbidden", { status: 403, headers: { "Cache-Control": "no-store" } })
        // The answer is in the page's language: `/en/segnala-problema` is the English page
        const { locale } = splitLocalePath(new URL(request.url).pathname)
        const submitted = await submitProblemReport(await request.formData(), locale)
        return next({ context: { submitted } })
      },
    },
  },
  // `serverContext` is what the POST handler passed on: it exists only while the server renders the answer to a form
  loader: ({ serverContext }): ReportState => serverContext?.submitted ?? idle,
  head: ({ match }) => {
    const t = translate(match.context, "segnalaProblema")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  headers: ({ loaderData }) => (loaderData?.status === "idle" ? STATIC_PAGE_HEADERS : DYNAMIC_PAGE_HEADERS),
  component: ReportProblemPage,
})

function ReportProblemPage() {
  const t = useTranslations("segnalaProblema.header")
  return (
    <main className={FLOW_MAIN}>
      <FlowHeader title={t("title")} subtitle={t("subtitle")} backHref="/" />
      <ProblemReportForm submitted={Route.useLoaderData()} />
    </main>
  )
}
