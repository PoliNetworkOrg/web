import { useTranslations } from "use-intl"
import { CopyTaxCode } from "@/components/chi-siamo/copy-tax-code"
import { Glass } from "@/components/glass"
import { CONTAINER, SECTION_LEAD, SECTION_TITLE } from "@/components/layout/page"
import { Shape } from "@/components/shapes"

const TAX_CODE = "97927490157"

const steps = ["find", "sign", "taxCode"] as const

/**
 * The page's close. From lg, one glass panel: the text and the three steps beside the 5x1000 and its tax code. On phones
 * and tablets, where that panel was a long dense column, a centred heading like the other sections', then the 5x1000
 * card and the steps as rows of their own.
 */
export function SupportSection() {
  return (
    // `id`: the footer's 5x1000 card links here
    <section id="sostienici" className={`${CONTAINER} scroll-mt-40`}>
      <PhoneSupport />
      <DesktopSupport />
    </section>
  )
}

function PhoneSupport() {
  const t = useTranslations("chiSiamo.support")
  return (
    <div className="flex flex-col items-center gap-10 md:gap-14 lg:hidden">
      <div className="flex max-w-200 flex-col items-center gap-4 text-center">
        <h2 className={SECTION_TITLE}>{t("title")}</h2>
        <p className={`${SECTION_LEAD} text-balance`}>
          {t.rich("lead", { accent: (chunks) => <span className="text-blue-secondary">{chunks}</span> })}
        </p>
      </div>

      <div className="flex w-full max-w-160 flex-col gap-4">
        {/* The shapes are inside the card, at two of its corners: the colour is the card's own, not a halo around it */}
        <Glass className="relative isolate flex flex-col items-center gap-4 overflow-hidden rounded-rectangles border-edge/60 bg-background-blur px-5 py-8 text-center max-md:bg-surface/65 max-md:backdrop-blur-none sm:px-10 dark:max-md:bg-surface/55">
          <Shape variant="big-blue" className="-top-28 -right-24 size-80" />
          <Shape variant="big-teal" className="-bottom-36 -left-28 size-96" />
          <p
            aria-hidden
            className="typo-display-large bg-linear-to-b from-blue-secondary to-blue-primary bg-clip-text text-transparent tabular-nums leading-none"
          >
            5x1000
          </p>
          <h3 className="typo-title-large text-balance">{t("highlight")}</h3>
          <CopyTaxCode value={TAX_CODE} className="mt-2" />
          <p className="typo-body-medium max-w-80 text-pretty text-text-muted">{t("noteShort")}</p>
        </Glass>

        <ol className="flex flex-col gap-3">
          {steps.map((step, index) => (
            <li key={step} className="flex items-center gap-4 rounded-3xl border border-edge bg-surface/55 p-4">
              {/* The number in the tile of the timelines' icons */}
              <span className="typo-title-large dark:icon-tile flex size-12 shrink-0 items-center justify-center rounded-lg bg-background-blur text-blue-secondary tabular-nums">
                {index + 1}
              </span>
              <p className="typo-body-medium sm:typo-body-large text-pretty">{t(`steps.${step}`)}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

function DesktopSupport() {
  const t = useTranslations("chiSiamo.support")
  return (
    <div className="relative isolate hidden lg:block">
      {/* Real shapes behind the panel, so its blur has something to frost, like the footer's glass. The painted glow
          inside it before made it read as a flat card */}
      <div aria-hidden className="-z-10 pointer-events-none absolute inset-0">
        <Shape variant="big-teal" className="-top-16 right-[8%] size-110" />
        <Shape variant="small-blue" className="bottom-0 left-[6%] size-80" />
      </div>
      <Glass className="relative grid grid-cols-2 gap-16 rounded-rectangles border-edge/60 bg-background-blur p-14 backdrop-blur-md">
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

        <div className="@container relative flex min-w-0 flex-col justify-center gap-6">
          <p
            aria-hidden
            className="typo-display-extralarge bg-linear-to-b from-blue-secondary to-blue-primary bg-clip-text text-[min(7.5rem,27cqw)] text-transparent tabular-nums leading-none"
          >
            5x1000
          </p>
          <h3 className="typo-headline-medium text-balance">{t("highlight")}</h3>
          <CopyTaxCode value={TAX_CODE} />
          <p className="typo-body-medium text-pretty text-text-muted">{t("note")}</p>
        </div>
      </Glass>
    </div>
  )
}
