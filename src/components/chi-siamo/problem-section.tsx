import { AnimatePresence, MotionConfig, motion } from "motion/react"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"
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
import { useInView, useReducedMotion } from "@/utils/motion"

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

/**
 * Where a bubble can appear: `top` and the distance from its `side` of the field, in % of the field. A bubble is placed
 * up to `JITTER`% further in, at random, so the same spot never looks the same twice.
 *
 * From xl the bubbles stay on one line (at most ~470px, 41% of the field): rows 77px apart, holding either two bubbles,
 * one per side, or one towards the middle, so no two can touch. Below xl they wrap within 85% of the field and take a
 * row each, alternating sides like the messages of a chat.
 */
type Spot = { top: number; side: "left" | "right"; inset: number }
const WIDE_SPOTS: Spot[] = [
  { top: 0, side: "left", inset: 2 },
  { top: 0, side: "right", inset: 4 },
  { top: 16, side: "left", inset: 30 },
  { top: 32, side: "left", inset: 0 },
  { top: 32, side: "right", inset: 0 },
  { top: 48, side: "left", inset: 18 },
  { top: 64, side: "left", inset: 4 },
  { top: 64, side: "right", inset: 2 },
  { top: 80, side: "right", inset: 22 },
]
const NARROW_SPOTS: Spot[] = [
  { top: 0, side: "left", inset: 0 },
  { top: 20, side: "right", inset: 0 },
  { top: 40, side: "left", inset: 4 },
  { top: 60, side: "right", inset: 2 },
  { top: 80, side: "left", inset: 0 },
]
const SPOTS: Record<Layout, Spot[]> = { wide: WIDE_SPOTS, narrow: NARROW_SPOTS }
/** The spots of the questions that stay put with reduced motion: one per row */
const STILL_SPOTS: Record<Layout, number[]> = { wide: [0, 2, 4, 5, 6, 8], narrow: [0, 1, 2, 3] }
/** And up to this % lower than its row: rows have ~20px to spare, this takes half */
const DROP = 2
const JITTER = { wide: 6, narrow: 8 }
/** How many bubbles are on screen at once: one spot or more always stays free for the next */
const VISIBLE = { wide: 6, narrow: 4 }

const WIDE = "(min-width: 80rem)"
const subscribeWide = (onChange: () => void) => {
  const media = matchMedia(WIDE)
  media.addEventListener("change", onChange)
  return () => media.removeEventListener("change", onChange)
}

type Layout = "wide" | "narrow"
type Bubble = { id: number; layout: Layout; spot: number; question: number; jitter: number; drop: number }

const random = (min: number, max: number) => min + Math.random() * (max - min)
const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)] as T

export function ProblemSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.3 })
  const reduceMotion = useReducedMotion()
  const wide = useSyncExternalStore(
    subscribeWide,
    () => matchMedia(WIDE).matches,
    () => false
  )
  const layout: Layout = wide ? "wide" : "narrow"
  const [bubbles, setBubbles] = useState<Bubble[]>([])
  // The bubbles as last set, for the timer to decide what comes next without waiting for a render
  const latest = useRef<Bubble[]>([])
  const sequence = useRef(0)

  useEffect(() => {
    const show = (next: Bubble[]) => {
      latest.current = next
      setBubbles(next)
    }
    // With reduced motion the first questions sit still, spread over the field, from the start
    if (reduceMotion) {
      show(STILL_SPOTS[layout].map((spot, i) => ({ id: i, layout, spot, question: i, jitter: 0, drop: 0 })))
      return
    }
    // A layout change moves every spot: start again from an empty field
    if (latest.current.some((bubble) => bubble.layout !== layout)) show([])
    // Paused off screen; once seen, the field fills one message at a time, then the oldest gives way to a new one
    if (!inView) return
    const spots = SPOTS[layout]
    let timer: ReturnType<typeof setTimeout>
    const step = () => {
      const current = latest.current
      const filling = current.length < VISIBLE[layout]
      const kept = filling ? current : current.slice(1)
      const free = spots.map((_, i) => i).filter((i) => !kept.some((bubble) => bubble.spot === i))
      // Somewhere else than the bubble that just left, so the field keeps moving
      const elsewhere = free.filter((i) => i !== current[0]?.spot || filling)
      const unused = questions.map((_, i) => i).filter((i) => !current.some((bubble) => bubble.question === i))
      show([
        ...kept,
        {
          id: sequence.current++,
          layout,
          spot: pick(elsewhere.length ? elsewhere : free),
          question: pick(unused),
          jitter: random(0, JITTER[layout]),
          drop: random(0, DROP),
        },
      ])
      timer = setTimeout(step, filling ? random(250, 600) : random(900, 1700))
    }
    timer = setTimeout(step, 200)
    return () => clearTimeout(timer)
  }, [inView, reduceMotion, layout])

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
        <div ref={ref} aria-hidden className="relative h-104 w-full max-w-xl xl:h-120 xl:max-w-6xl">
          <AnimatePresence>
            {bubbles.map((bubble) => {
              const question = questions[bubble.question] ?? questions[0]
              const spot = SPOTS[bubble.layout][bubble.spot]
              if (!spot) return null
              return (
                <motion.div
                  key={bubble.id}
                  style={{ top: `${spot.top + bubble.drop}%`, [spot.side]: `${spot.inset + bubble.jitter}%` }}
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.6, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0, transition: { type: "spring", bounce: 0.35, duration: 0.5 } }}
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.25, ease: "easeIn" } }}
                  className={cn(
                    "absolute flex max-w-[85%] items-center gap-3 rounded-rectangles border border-white/50 bg-background-blur px-4 py-3 backdrop-blur-md xl:max-w-none xl:gap-4 xl:px-5 xl:py-4",
                    // A speech bubble: the corner towards its side is the tail, and it grows out of it
                    spot.side === "left" ? "origin-bottom-left rounded-bl-md" : "origin-bottom-right rounded-br-md"
                  )}
                >
                  <GradientIcon icon={question.icon} className="size-5 shrink-0 xl:size-6" />
                  <span className="typo-body-medium xl:typo-body-large xl:whitespace-nowrap">{question.text}</span>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      </MotionConfig>
    </section>
  )
}
