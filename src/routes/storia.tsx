import { createFileRoute } from "@tanstack/react-router"
import { useTranslations } from "use-intl"
import { CONTAINER, PAGE_MAIN, SECTION_LEAD, SECTION_TITLE } from "@/components/layout/page"
import { Boards } from "@/components/storia/boards"
import { Continuation } from "@/components/storia/continuation"
import { FirstQuestion } from "@/components/storia/first-question"
import { HistoryHero } from "@/components/storia/hero"
import { HistoricalPeople } from "@/components/storia/people"
import { HistoryProjects } from "@/components/storia/projects"
import { Chapters, Timeline } from "@/components/storia/timeline"
import { translate } from "@/i18n"
import { pageMeta } from "@/lib/seo"
import { cn } from "@/lib/utils"
import { fetchHistoryProjects } from "@/queries/functions"

export const Route = createFileRoute("/storia")({
  // The featured projects come from the backend at request time, like /progetti
  loader: () => fetchHistoryProjects(),
  head: ({ match }) => {
    const t = translate(match.context, "storia")
    return { meta: pageMeta({ title: t("meta.title"), description: t("meta.description") }) }
  },
  component: HistoryPage,
})

function HistoryPage() {
  const t = useTranslations("storia.origin")
  return (
    <main className={PAGE_MAIN}>
      <HistoryHero />

      {/* The story's start, with the question it began from told as a chat beside it from xl */}
      <section className={`${CONTAINER} grid items-center gap-12 xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] xl:gap-16`}>
        <div className="flex flex-col items-center gap-4 text-center xl:items-start xl:text-left">
          <h2 className={cn(SECTION_TITLE, "max-w-200")}>{t("title")}</h2>
          <div className={cn(SECTION_LEAD, "flex max-w-180 flex-col gap-5")}>
            <p>{t("start")}</p>
            <p>{t.rich("growth", { accent: (chunks) => <span className="text-blue-secondary">{chunks}</span> })}</p>
          </div>
        </div>
        <div className="flex justify-center">
          <FirstQuestion />
        </div>
      </section>

      <Timeline />
      <Chapters />
      <Boards />
      <HistoricalPeople />
      <HistoryProjects projects={Route.useLoaderData()} />
      <Continuation />
    </main>
  )
}
