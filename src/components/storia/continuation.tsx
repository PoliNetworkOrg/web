import { FiArrowUpRight } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { FillLine } from "@/components/fill-line"
import { Glass } from "@/components/glass"
import { CONTAINER, SECTION_LEAD, SECTION_TITLE } from "@/components/layout/page"
import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** `null`: today */
const years = ["2016", "2022", null] as const

// The years on the same line as the other timelines: glass tiles on a 4px line that fills up to today. The next chapter
// is an open, dashed tile at the end of a dashed stretch: it hasn't been written yet.
export function Continuation() {
  const t = useTranslations("storia")
  return (
    <section
      className={`${CONTAINER} grid items-center gap-12 xl:grid-cols-2 xl:gap-16`}
      aria-labelledby="continua-title"
    >
      <div className="flex min-w-0 flex-col items-start gap-6 max-xl:items-center max-xl:text-center">
        <h2 id="continua-title" className={SECTION_TITLE}>
          {t("continuation.title")}
        </h2>
        <p className={cn(SECTION_LEAD, "max-w-145")}>{t("continuation.lead")}</p>
      </div>

      <div className="flex min-w-0 flex-col items-center gap-8">
        <ol className="flex w-full max-w-130 items-center" aria-label={t("continuation.years")}>
          {years.map((year, index) => (
            <li key={year ?? "today"} className={cn("flex items-center", index > 0 && "flex-1")}>
              {index > 0 && (
                <FillLine
                  direction="across"
                  joins="previous"
                  step={index - 1}
                  steps={years.length - 1}
                  className="mx-2 h-1 flex-1 sm:mx-3"
                />
              )}
              <Glass className="typo-title-medium sm:typo-title-large timeline-tile timeline-tile-across flex h-14 min-w-16 items-center justify-center rounded-rectangles border-edge bg-surface/70 px-3 py-0 text-blue-secondary sm:h-18 sm:min-w-20">
                {year ?? t("today")}
              </Glass>
            </li>
          ))}
          <li className="flex flex-1 items-center">
            <span aria-hidden className="mx-2 h-0 flex-1 border-blue-primary/50 border-t-4 border-dashed sm:mx-3" />
            <span className="typo-title-medium sm:typo-title-large flex h-14 min-w-16 items-center justify-center rounded-rectangles border-2 border-blue-primary/60 border-dashed px-3 text-blue-secondary sm:h-18 sm:min-w-20">
              <span aria-hidden>?</span>
              <span className="sr-only">{t("continuation.nextChapter")}</span>
            </span>
          </li>
        </ol>
        <p className="typo-title-large sm:typo-headline-medium text-balance text-center text-blue-secondary">
          {t("continuation.closing")}
        </p>
        <Button asChild size="lg">
          <Link href="/unisciti">
            {t("continuation.cta")} <FiArrowUpRight aria-hidden className="nudge-out" />
          </Link>
        </Button>
      </div>
    </section>
  )
}
