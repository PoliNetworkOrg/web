import { CopyTaxCode } from "@/components/chi-siamo/copy-tax-code"
import { Glass } from "@/components/glass"
import { CONTAINER, SECTION_LEAD, SECTION_TITLE } from "@/components/layout/page"
import { Shape } from "@/components/shapes"

const TAX_CODE = "97927490157"

const steps = [
  "Nella dichiarazione dei redditi (730, Redditi PF o CU) cerca il riquadro del 5x1000.",
  "Firma nella sezione dedicata al sostegno degli Enti del Terzo Settore.",
  "Sotto la firma, inserisci il nostro codice fiscale.",
] as const

/**
 * The page's close: a centred heading like the other sections, then the 5x1000 card (the figure, the tax code to copy)
 * and beside it, from lg, the three steps to give it.
 */
export function SupportSection() {
  return (
    // `id`: the footer's 5x1000 card links here
    <section id="sostienici" className={`${CONTAINER} flex scroll-mt-40 flex-col items-center gap-10 md:gap-14`}>
      <div className="flex max-w-200 flex-col items-center gap-4 text-center">
        <h2 className={SECTION_TITLE}>Sostieni PoliNetwork</h2>
        <p className={`${SECTION_LEAD} text-balance`}>
          Puoi destinarci il 5x1000 nella dichiarazione dei redditi: è una quota IRPEF che verseresti comunque, e
          sceglierci <span className="text-blue-secondary">non ti costa nulla</span>.
        </p>
      </div>

      <div className="grid w-full max-w-6xl items-stretch gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-10">
        {/* The shapes are inside the card, at two of its corners: the colour is the card's own, not a halo around it */}
        <Glass className="relative isolate flex flex-col items-center justify-center gap-5 overflow-hidden rounded-rectangles border-white/60 bg-background-blur px-6 py-10 text-center sm:px-10">
          <Shape variant="big-blue" className="-top-28 -right-24 size-80" />
          <Shape variant="big-teal" className="-bottom-36 -left-28 size-96" />
          <p
            aria-hidden
            className="typo-display-large sm:typo-display-extralarge bg-linear-to-b from-blue-secondary to-blue-primary bg-clip-text text-transparent tabular-nums leading-none"
          >
            5x1000
          </p>
          <h3 className="typo-headline-small text-balance">Il tuo 5x1000 può fare la differenza</h3>
          <CopyTaxCode value={TAX_CODE} className="mt-2" />
          <p className="typo-body-medium max-w-80 text-pretty text-slate-600">
            Non sostituisce l’8x1000 o il 2x1000: puoi sceglierli tutti.
          </p>
        </Glass>

        <ol className="flex flex-col justify-center gap-4">
          {steps.map((step, index) => (
            <li
              key={step}
              className="flex items-center gap-4 rounded-3xl border border-white bg-white/55 p-4 sm:gap-5 sm:p-5"
            >
              {/* The number in the tile of the timelines' icons */}
              <span className="typo-title-large flex size-12 shrink-0 items-center justify-center rounded-[23.5%] bg-background-blur text-blue-secondary tabular-nums">
                {index + 1}
              </span>
              <p className="typo-body-large text-pretty">{step}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
