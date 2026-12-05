import { useTranslations } from "use-intl"
import { Glass } from "@/components/glass"
import { cn } from "@/lib/utils"
import { daysBetween, SESSIONS } from "./data"
import { PANEL } from "./styles"
import { useDates } from "./use-dates"

/** The three exam sessions, the dates students look for first, large and in green */
export function Sessions() {
  const t = useTranslations("calendario")
  const dates = useDates()

  return (
    <ul className="grid gap-5 lg:grid-cols-3">
      {SESSIONS.map((session) => (
        <li key={session.key} className="flex">
          <Glass
            className={cn(
              PANEL,
              "relative flex w-full flex-col gap-5 overflow-hidden shadow-[0_0_40px_-18px_var(--color-green)]"
            )}
          >
            {/* The green of the exams on every card, as on the days of the calendar below */}
            <span aria-hidden className="absolute inset-x-0 top-0 h-1.5 bg-green" />
            <div className="flex flex-col gap-2 pt-1">
              <h3 className="typo-label-large text-text-secondary uppercase">{t(`ranges.${session.key}Session`)}</h3>
              <p className="typo-headline-small text-balance text-text-primary">
                {dates.range(session.from, session.to, true)}
              </p>
              <p className="typo-label-medium w-fit rounded-full bg-green px-3 py-1 text-text-primary">
                {t("sessions.weeks", { count: Math.round(daysBetween(session.from, session.to) / 7) })}
              </p>
            </div>
            <dl className="typo-body-medium mt-auto flex flex-col gap-2 border-grey/40 border-t pt-4 text-text-secondary">
              <div className="flex flex-wrap justify-between gap-x-4">
                <dt>{t("kinds.activity")}</dt>
                <dd className="text-text-primary">{dates.range(session.activity.from, session.activity.to)}</dd>
              </div>
              {session.oral && (
                <div className="flex flex-wrap justify-between gap-x-4">
                  <dt>{t("kinds.oral")}</dt>
                  <dd className="text-text-primary">{dates.range(session.oral.from, session.oral.to)}</dd>
                </div>
              )}
            </dl>
          </Glass>
        </li>
      ))}
    </ul>
  )
}
