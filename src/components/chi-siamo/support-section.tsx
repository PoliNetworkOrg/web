import { useTranslations } from "use-intl"
import { CopyTaxCode } from "@/components/chi-siamo/copy-tax-code"
import { Glass } from "@/components/glass"
import { CONTAINER, SECTION_TITLE } from "@/components/layout/page"
import { Shape } from "@/components/shapes"

const TAX_CODE = "97927490157"

const steps = ["find", "sign", "taxCode"] as const

export function SupportSection() {
  const t = useTranslations("chiSiamo.support")
  return (
    // `id`: the footer's 5x1000 card links here
    <section id="sostienici" className={`${CONTAINER} relative isolate scroll-mt-40`}>
      {/* Real shapes behind the panel, so its blur has something to frost, like the footer's glass. The painted glow
          inside it before made it read as a flat card */}
      <div aria-hidden className="-z-10 pointer-events-none absolute inset-0">
        <Shape variant="big-teal" className="-top-16 right-[8%] size-110" />
        <Shape variant="small-blue" className="bottom-0 left-[6%] size-80" />
      </div>
      <Glass className="relative grid gap-10 rounded-rectangles border-white/60 bg-background-blur p-6 backdrop-blur-xl sm:p-10 lg:grid-cols-2 lg:gap-16 lg:p-14">
        <div className="relative flex min-w-0 flex-col gap-6">
          <h2 className={SECTION_TITLE}>{t("title")}</h2>
          <p className="typo-body-large max-w-140 text-pretty">{t("intro")}</p>

          <ol className="flex flex-col gap-4">
            {steps.map((step, index) => (
              // Just the number, in the site's blue, like the other numbered steps: no filled circle
              <li key={step} className="typo-body-large grid grid-cols-[1.25rem_minmax(0,1fr)] items-baseline gap-3">
                <span className="text-right font-medium text-blue-secondary tabular-nums">{index + 1}</span>
                <p className="text-pretty">{t(`steps.${step}`)}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="relative flex min-w-0 flex-col justify-center gap-6">
          <p
            aria-hidden
            className="typo-display-large sm:typo-display-extralarge bg-linear-to-b from-blue-secondary to-blue-primary bg-clip-text text-transparent tabular-nums leading-none"
          >
            5x1000
          </p>
          <h3 className="typo-headline-medium text-balance">{t("highlight")}</h3>
          <CopyTaxCode value={TAX_CODE} />
          <p className="typo-body-medium text-pretty text-slate-600">{t("note")}</p>
        </div>
      </Glass>
    </section>
  )
}
