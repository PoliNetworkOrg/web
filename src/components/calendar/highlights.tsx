import type { ReactNode } from "react"
import { useTranslations } from "use-intl"
import { Glass } from "@/components/glass"
import { cn } from "@/lib/utils"
import { type DayKind, GRADUATIONS, MIDTERMS, SEMESTERS, VACATIONS } from "./data"
import { KIND_CLASSES, PANEL } from "./styles"
import { useDates } from "./use-dates"

function Block({ kind, title, children }: { kind: DayKind; title: string; children: ReactNode }) {
  return (
    <Glass className={cn(PANEL, "flex flex-col gap-4")}>
      <h3 className="typo-title-large flex items-center gap-3 text-text-primary">
        <span
          aria-hidden
          className={cn("size-4 shrink-0 rounded-full ring-1 ring-grey/50 ring-inset", KIND_CLASSES[kind])}
        />
        {title}
      </h3>
      <ul className="typo-body-medium flex flex-col gap-2.5">{children}</ul>
    </Glass>
  )
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
      <span className="text-text-secondary">{label}</span>
      <span className="text-right text-text-primary">{value}</span>
    </li>
  )
}

/** The other dates that matter: lessons, midterms, graduations and the breaks, in four panels */
export function Highlights() {
  const t = useTranslations("calendario")
  const dates = useDates()
  const sites = (item: { milan: string; territorial: string }) => [
    { site: "milan" as const, date: item.milan },
    { site: "territorial" as const, date: item.territorial },
  ]

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <Block kind="lesson" title={t("highlights.lessons")}>
        {SEMESTERS.map(({ key, from, to }) => (
          <Row key={key} label={t(`highlights.${key}Semester`)} value={dates.range(from, to, true)} />
        ))}
      </Block>
      <Block kind="midterm" title={t("kinds.midterm")}>
        {MIDTERMS.map(({ key, from, to }) => (
          <Row key={key} label={t(`ranges.${key}`)} value={dates.range(from, to, true)} />
        ))}
      </Block>
      <Block kind="vacation" title={t("highlights.breaks")}>
        {VACATIONS.map(({ key, from, to }) => (
          <Row key={key} label={t(`ranges.${key}Break`)} value={dates.range(from, to, true)} />
        ))}
      </Block>
      <Glass className={cn(PANEL, "flex flex-col gap-4")}>
        <h3 className="typo-title-large flex items-center gap-3 text-text-primary">
          <span aria-hidden className={cn("size-4 shrink-0 rounded-full", KIND_CLASSES.master)} />
          {t("highlights.graduations")}
        </h3>
        {(["bachelor", "master"] as const).map((level) => (
          <div key={level} className="flex flex-col gap-2">
            <h4 className="typo-label-large flex items-center gap-2 text-text-secondary uppercase">
              <span aria-hidden className={cn("size-3 rounded-full", KIND_CLASSES[level])} />
              {t(`kinds.${level}`)}
            </h4>
            <ul className="typo-body-medium flex flex-col gap-1.5">
              {GRADUATIONS.filter((item) => item.level === level).map((item) => (
                <li key={item.milan} className="flex flex-wrap gap-x-5 gap-y-0.5 text-text-primary">
                  {sites(item)
                    .sort((a, b) => a.date.localeCompare(b.date))
                    .map(({ site, date }) => (
                      <span key={site}>
                        {dates.day(date)} <span className="text-text-secondary">· {t(`sites.${site}`)}</span>
                      </span>
                    ))}
                </li>
              ))}
            </ul>
          </div>
        ))}
        <p className="typo-body-small text-text-secondary">{t("sites.note")}</p>
      </Glass>
    </div>
  )
}
