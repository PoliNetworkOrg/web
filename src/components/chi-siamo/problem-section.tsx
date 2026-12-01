import { AnimatePresence, MotionConfig, motion, useInView } from "motion/react"
import { useEffect, useRef, useState } from "react"
import {
  FiBook,
  FiCalendar,
  FiClipboard,
  FiDollarSign,
  FiEdit,
  FiFileText,
  FiGlobe,
  FiRepeat,
  FiUsers,
} from "react-icons/fi"
import { GradientIcon } from "@/components/gradient-icon"
import { CONTAINER, SECTION_LEAD, SECTION_TITLE } from "@/components/layout/page"
import { cn } from "@/lib/utils"
import { useReducedMotion } from "@/utils/motion"

const questions = [
  { text: "Dove trovo il gruppo del mio corso?", icon: FiUsers },
  { text: "Come funziona il piano degli studi?", icon: FiFileText },
  { text: "Cosa succede se non passo l’OFA di inglese?", icon: FiEdit },
  { text: "Quando escono le graduatorie del TOL?", icon: FiClipboard },
  { text: "Come mi iscrivo a un appello d’esame?", icon: FiCalendar },
  { text: "Dove trovo appunti e temi d’esame?", icon: FiBook },
  { text: "Come si calcolano le tasse universitarie?", icon: FiDollarSign },
  { text: "Posso cambiare corso dopo il primo anno?", icon: FiRepeat },
  { text: "Come funziona l’Erasmus?", icon: FiGlobe },
  { text: "Dove si trova l’aula della lezione?", icon: FiBook },
  { text: "Quando posso modificare il piano studi?", icon: FiFileText },
  { text: "Quali documenti servono per l’ISEE?", icon: FiClipboard },
  { text: "Ci sono gruppi per le matricole?", icon: FiUsers },
  { text: "Come faccio a convalidare un esame?", icon: FiEdit },
  { text: "Quando scade l’iscrizione al semestre?", icon: FiCalendar },
  { text: "Come trovo il ricevimento del docente?", icon: FiUsers },
  { text: "Come si richiede una borsa di studio?", icon: FiDollarSign },
  { text: "Dove posso studiare tra una lezione e l’altra?", icon: FiBook },
] as const

const SLOTS = 8
/**
 * On phones only the first four slots are shown, scattered across the screen's whole width and running past its edges:
 * fewer bubbles in less height than a column of them. From sm they line up in two columns
 */
const PHONE_SLOTS = [
  "max-sm:top-0 max-sm:left-[-12%]",
  "max-sm:top-[4.5rem] max-sm:left-[40%]",
  "max-sm:top-[9rem] max-sm:left-[-6%]",
  "max-sm:top-[13.5rem] max-sm:left-[30%]",
]
/**
 * One bubble changes every SWAP_EVERY ms, in an order that hops between rows and columns, so neighbours never change one
 * after the other; the phone's four slots (0–3) come every other turn
 */
const SWAP_EVERY = 1200
const SWAP_ORDER = [0, 5, 2, 7, 1, 4, 3, 6]
const ENTRANCE_STAGGER = 0.08
/** The site's UI curves (`--ease-ui-out` and `--ease-ui-in` in animations.css) */
const EASE_UI_OUT = [0.2, 0.8, 0.2, 1] as const
const EASE_UI_IN = [0.4, 0, 1, 1] as const

type Bubble = { slot: number; question: number; id: number; offset: number; top: number }

export function ProblemSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.3 })
  const reduceMotion = useReducedMotion()
  const [shown, setShown] = useState<Bubble[]>(() =>
    Array.from({ length: SLOTS }, (_, i) => ({ slot: i, question: i, id: i, offset: (i * 7) % 15, top: (i * 5) % 13 }))
  )
  const sequence = useRef(SLOTS)
  // False until the section is first seen: the bubbles then pop in, instead of already being there
  const [entered, setEntered] = useState(false)

  useEffect(() => {
    if (inView) setEntered(true)
  }, [inView])

  useEffect(() => {
    // Cycles only while visible, and not at all with reduced motion: the first questions stay put
    if (!inView || reduceMotion) return
    let tick = 0
    const id = setInterval(() => {
      const slot = SWAP_ORDER[tick++ % SWAP_ORDER.length] ?? 0
      const bubbleId = sequence.current++
      const offset = Math.random() * 16
      const top = Math.random() * 12
      const candidate = Math.floor(Math.random() * questions.length)
      setShown((current) => {
        let next = candidate
        while (current.some((bubble) => bubble.question === next)) next = (next + 1) % questions.length
        return current.map((bubble, i) =>
          i === slot
            ? { ...bubble, question: next, id: bubbleId, offset: (bubble.offset + 5 + (offset % 6)) % 16, top }
            : bubble
        )
      })
    }, SWAP_EVERY)
    return () => clearInterval(id)
  }, [inView, reduceMotion])

  return (
    <section className={`${CONTAINER} flex flex-col items-center gap-10 md:gap-14`}>
      <div className="flex flex-col items-center gap-4 text-center">
        <h2 className={SECTION_TITLE}>Il problema</h2>
        <p className={cn(SECTION_LEAD, "max-w-180 text-balance")}>
          Il PoliMi è complesso. Le informazioni non dovrebbero esserlo.
        </p>
      </div>

      {/* The questions students ask, popping up and fading away. Screen readers get them as a plain list */}
      <ul className="sr-only">
        {questions.map((question) => (
          <li key={question.text}>{question.text}</li>
        ))}
      </ul>
      <MotionConfig reducedMotion="user">
        <div
          ref={ref}
          aria-hidden
          // On phones it spans the screen, past the page's gutters, so the bubbles can run off its edges
          className="max-sm:-mx-6 relative h-72 w-[calc(100%+3rem)] sm:grid sm:h-auto sm:w-full sm:max-w-6xl sm:grid-cols-2 sm:gap-x-6 sm:gap-y-2"
        >
          {shown.map((bubble, i) => {
            const question = questions[bubble.question] ?? questions[0]
            // The first question of each slot waits for the ones above it; the later ones swap in at once
            const delay = bubble.id < SLOTS ? i * ENTRANCE_STAGGER : 0
            return (
              // A fixed-height slot: a question wrapping onto two lines doesn't push the others
              <div
                key={bubble.slot}
                className={cn(
                  "min-w-0 items-start max-sm:absolute sm:flex sm:h-24",
                  i < PHONE_SLOTS.length ? cn("flex", PHONE_SLOTS[i]) : "hidden"
                )}
              >
                <AnimatePresence mode="wait">
                  {(entered || reduceMotion) && (
                    <motion.div
                      key={bubble.id}
                      // The sideways jitter is for the columns from sm: on phones the slot already places the bubble
                      style={{ "--offset": `${bubble.offset}%`, marginTop: bubble.top } as React.CSSProperties}
                      // Like the page's other entrances (`animate-hero-enter`): rising a few pixels as it fades in, on
                      // the site's curve, then fading out a little upwards before the next question takes the slot
                      initial={reduceMotion ? false : { opacity: 0, scale: 0.97, y: 10 }}
                      animate={{
                        opacity: 1,
                        scale: 1,
                        y: 0,
                        transition: { duration: 0.45, ease: EASE_UI_OUT, delay },
                      }}
                      exit={{ opacity: 0, scale: 0.98, y: -6, transition: { duration: 0.28, ease: EASE_UI_IN } }}
                      className="sm:ml-(--offset) sm:max-w-[calc(100%-var(--offset))]"
                    >
                      {/* Each bubble bobs gently, out of step with the others */}
                      <motion.div
                        // Only while the section is on screen: off screen it would keep animating for nothing
                        animate={reduceMotion || !inView ? { y: 0 } : { y: [0, -3, 0] }}
                        transition={
                          reduceMotion || !inView
                            ? { duration: 0.3 }
                            : { duration: 4 + i * 0.7, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }
                        }
                        // No backdrop blur, as on the accordions: blurred bubbles that bob and fade were re-blurred on
                        // every frame, which made them flicker. A denser fill keeps the glass look over the shapes
                        className="flex items-center gap-4 rounded-rectangles border border-white/50 bg-white/55 px-5 py-4"
                      >
                        <GradientIcon icon={question.icon} className="size-6 shrink-0" />
                        {/* One line on phones, however long: the bubble runs off the screen rather than wrapping */}
                        <span className="typo-body-medium sm:typo-body-large max-sm:whitespace-nowrap sm:text-pretty">
                          {question.text}
                        </span>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </MotionConfig>
    </section>
  )
}
