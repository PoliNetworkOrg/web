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
 * Each bubble takes a row of its own, so no two can touch, and is centred on a point near the middle of the field: up
 * to `SPREAD`% left or right of it, at random. From xl a bubble stays on one line (at most ~470px, 41% of the field),
 * below xl it wraps within 85% of the field and leans alternately left and right, like the messages of a chat.
 */
const ROWS: Record<Layout, number[]> = {
  // 72px apart in the 512px field, for bubbles 58px tall
  wide: [0, 14, 28, 42, 56, 70, 84],
  // 83px apart in the 416px field, for bubbles of two lines, 64px tall
  narrow: [0, 20, 40, 60, 80],
}
/** How far from the middle a bubble's centre can be, in % of the field: with the bubble's half width, never past an edge */
const SPREAD: Record<Layout, number> = { wide: 22, narrow: 7 }
/** The questions that stay put with reduced motion: their row and how far from the middle */
const STILL: Record<Layout, { row: number; shift: number }[]> = {
  wide: [
    { row: 0, shift: -10 },
    { row: 2, shift: 12 },
    { row: 4, shift: -16 },
    { row: 6, shift: 6 },
  ],
  narrow: [
    { row: 0, shift: -5 },
    { row: 1, shift: 5 },
    { row: 2, shift: -5 },
    { row: 3, shift: 5 },
  ],
}
/** And up to this % lower than its row, out of the ~14px each row has to spare */
const DROP = 1
/**
 * How many bubbles are on screen: the count wanders between these at random, at least one row always free for the next.
 * The field first fills up to `min` quickly, one bubble at a time
 */
const COUNT: Record<Layout, { min: number; max: number }> = { wide: { min: 3, max: 6 }, narrow: { min: 2, max: 4 } }

type Layout = "wide" | "narrow"

const WIDE = "(min-width: 80rem)"
const subscribeWide = (onChange: () => void) => {
  const media = matchMedia(WIDE)
  media.addEventListener("change", onChange)
  return () => media.removeEventListener("change", onChange)
}

type Bubble = { id: number; layout: Layout; row: number; shift: number; question: number; drop: number }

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
      show(STILL[layout].map((still, i) => ({ id: i, layout, ...still, question: i, drop: 0 })))
      return
    }
    // A layout change moves every spot: start again from an empty field
    if (latest.current.some((bubble) => bubble.layout !== layout)) show([])
    // Paused off screen; once seen, the field fills one message at a time, then the oldest gives way to a new one
    if (!inView) return
    const rows = ROWS[layout]
    let timer: ReturnType<typeof setTimeout>
    const spread = SPREAD[layout]
    const { min, max } = COUNT[layout]
    let filled = latest.current.length >= min
    // The rows the last bubbles left, still fading out: a new one goes elsewhere, so the field keeps moving
    let recent: number[] = []
    const add = (current: Bubble[]): Bubble[] => {
      const free = rows.map((_, i) => i).filter((i) => !current.some((bubble) => bubble.row === i))
      const elsewhere = free.filter((i) => !recent.includes(i))
      const row = pick(elsewhere.length ? elsewhere : free)
      const unused = questions.map((_, i) => i).filter((i) => !current.some((bubble) => bubble.question === i))
      return [
        ...current,
        {
          id: sequence.current++,
          layout,
          row,
          // On phones the rows lean left and right in turn; from xl anywhere around the middle
          shift: layout === "narrow" ? (row % 2 ? 1 : -1) * random(2, spread) : random(-spread, spread),
          question: pick(unused),
          drop: random(0, DROP),
        },
      ]
    }
    const step = () => {
      let next = latest.current
      if (!filled) {
        next = add(next)
        filled = next.length >= min
      } else {
        // One or two bubbles come or go, whichever way, as long as the count stays between min and max
        const times = Math.random() < 0.35 ? 2 : 1
        const grow = next.length <= min ? true : next.length >= max ? false : Math.random() < 0.5
        for (let i = 0; i < times; i++) {
          if (grow && next.length < max) next = add(next)
          else if (!grow && next.length > min) {
            // One of the two oldest, so none lingers for long
            const gone = Math.floor(Math.random() * Math.min(2, next.length))
            recent = [next[gone]?.row ?? -1, ...recent].slice(0, 2)
            next = next.filter((_, j) => j !== gone)
          }
        }
      }
      show(next)
      timer = setTimeout(step, filled ? random(600, 1500) : random(250, 600))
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
        <div ref={ref} aria-hidden className="relative h-104 w-full max-w-xl xl:h-128 xl:max-w-6xl">
          <AnimatePresence>
            {bubbles.map((bubble) => {
              const question = questions[bubble.question] ?? questions[0]
              const top = ROWS[bubble.layout][bubble.row] ?? 0
              return (
                // The row, across the whole field: the bubble is centred in it, then moved by its shift
                <motion.div
                  key={bubble.id}
                  style={{ top: `${top + bubble.drop}%` }}
                  exit={{ opacity: 0, transition: { duration: 0.25, ease: "easeIn" } }}
                  className="absolute inset-x-0 flex justify-center"
                >
                  <motion.div
                    style={{ left: `${bubble.shift}%` }}
                    initial={reduceMotion ? false : { opacity: 0, scale: 0.6, y: 12 }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      y: 0,
                      transition: { type: "spring", bounce: 0.35, duration: 0.5 },
                    }}
                    exit={{ scale: 0.9, transition: { duration: 0.25, ease: "easeIn" } }}
                    className={cn(
                      "relative flex max-w-[85%] items-center gap-3 rounded-rectangles border border-white/50 bg-background-blur px-4 py-3 backdrop-blur-md xl:max-w-none xl:gap-4 xl:px-5 xl:py-4",
                      // A speech bubble: the corner on the side it leans to is the tail, and it grows out of it
                      bubble.shift < 0 ? "origin-bottom-left rounded-bl-md" : "origin-bottom-right rounded-br-md"
                    )}
                  >
                    <GradientIcon icon={question.icon} className="size-5 shrink-0 xl:size-6" />
                    <span className="typo-body-medium xl:typo-body-large xl:whitespace-nowrap">{question.text}</span>
                  </motion.div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      </MotionConfig>
    </section>
  )
}
