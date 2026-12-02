import { FiBook, FiClipboard, FiFileText, FiGift, FiUser, FiUserCheck } from "react-icons/fi"
import { FillLine } from "@/components/fill-line"
import { Glass } from "@/components/glass"
import { CONTAINER, SECTION_LEAD, SECTION_TITLE } from "@/components/layout/page"
import { cn } from "@/lib/utils"

const steps = [
  { title: "TOL", description: "Simulazioni, guide e consigli per affrontarlo al meglio.", icon: FiBook },
  { title: "Ammissione", description: "Graduatorie, scadenze e tutto ciò che serve per iniziare.", icon: FiClipboard },
  { title: "Primo anno", description: "Orientamento, gruppi, risorse e supporto tra studenti.", icon: FiUser },
  { title: "Esami", description: "Appunti, temi, consigli e strumenti per prepararti meglio.", icon: FiFileText },
  { title: "Indirizzo", description: "Informazioni chiare per decidere il tuo futuro al PoliMi.", icon: FiUserCheck },
  { title: "Laurea", description: "Fino al traguardo, insieme.", icon: FiGift },
] as const

const LAST = steps.length - 1

/**
 * The path, drawn like Unisciti's membership steps: an icon per step with the line to the next one 8px from it, the title
 * in blue and the description under it. Down the page on phones and tablets, where the line follows the scroll; across
 * from lg, where it reveals on its own (see `FillLine`).
 */
export function PathSection() {
  return (
    <section className={`${CONTAINER} flex flex-col gap-10 md:gap-14`}>
      <div className="flex flex-col items-center gap-4 text-center">
        <h2 className={SECTION_TITLE}>Il tuo percorso, sempre al tuo fianco</h2>
        <p className={`${SECTION_LEAD} max-w-215 text-balance`}>
          Dalla prima simulazione del TOL fino alla laurea, ogni studente ha sempre{" "}
          <span className="text-blue-secondary">una risposta</span> a portata di mano e{" "}
          <span className="text-blue-secondary">qualcuno</span> a cui chiederla.
        </p>
      </div>

      <ol className="mx-auto flex w-full max-w-160 flex-col lg:grid lg:max-w-none lg:grid-cols-6 lg:gap-6">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className="relative flex min-w-0 items-stretch gap-4 md:gap-6 lg:flex-col lg:items-center"
          >
            <div className="flex shrink-0 flex-col items-center">
              {/* The tile of the membership steps' icons: the symbol at about half its size, in blue */}
              <Glass className="flex size-12 items-center justify-center rounded-[23.5%] p-0 text-blue-secondary md:size-16">
                <step.icon aria-hidden className="size-6 md:size-7.5" />
              </Glass>
              {index < LAST && (
                // Down to the next step, beside the text (below lg)
                <FillLine
                  direction="down"
                  className="my-2 min-h-6 w-1 flex-1 lg:hidden"
                  fillClassName="bg-linear-to-b from-blue-secondary to-blue-primary"
                />
              )}
            </div>
            {index < LAST && (
              // Across to the next icon, 8px from each (from lg): the cell, less the icon and the two gaps, plus the
              // grid's gap
              <FillLine
                direction="across"
                className="absolute top-[1.875rem] left-[calc(50%+2.5rem)] hidden h-1 w-[calc(100%-3.5rem)] lg:block"
                fillClassName="bg-linear-to-r from-blue-secondary to-blue-primary"
              />
            )}
            <div
              className={cn(
                "flex min-w-0 flex-col gap-3 pt-2 md:pt-3 lg:items-center lg:pt-0 lg:text-center",
                index < LAST && "pb-10 lg:pb-0"
              )}
            >
              <h3 className="typo-headline-extrasmall sm:typo-title-large text-pretty text-blue-secondary">
                {step.title}
              </h3>
              <p className="typo-body-medium sm:typo-body-large text-pretty">{step.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
