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

type Layout = "wide" | "narrow"

/**
 * Where the bubbles sit: a fixed, balanced cloud, so the field always looks full and ordered, never bunched up. `top` and
 * `x` (the bubble's centre) are in % of the field. The bubble at each spot keeps changing: it fades out, and a moment
 * later another question pops up in its place, nudged by a little `JITTER` so the cloud never looks quite the same.
 *
 * From xl a bubble stays on one line (at most ~470px, 41% of the field): rows 96px apart, alternating two bubbles
 * 46% apart (at least ~55px between them) and one in the middle. Below xl it wraps within 85% of the field, one per
 * row, leaning left and right in turn like the messages of a chat.
 */
type Spot = { top: number; x: number }
const SPOTS: Record<Layout, Spot[]> = {
  wide: [
    { top: 0, x: 28 },
    { top: 0, x: 74 },
    { top: 20, x: 50 },
    { top: 40, x: 24 },
    { top: 40, x: 70 },
    { top: 60, x: 52 },
    { top: 80, x: 30 },
    { top: 80, x: 76 },
  ],
  narrow: [
    { top: 0, x: 44 },
    { top: 20, x: 56 },
    { top: 40, x: 44 },
    { top: 60, x: 56 },
    { top: 80, x: 44 },
  ],
}
/** How far, in % of the field, a bubble can stray from its spot: sideways, and down */
const JITTER: Record<Layout, { x: number; top: number }> = { wide: { x: 2, top: 1.5 }, narrow: { x: 1.5, top: 1 } }

const WIDE = "(min-width: 80rem)"
const subscribeWide = (onChange: () => void) => {
  const media = matchMedia(WIDE)
  media.addEventListener("change", onChange)
  return () => media.removeEventListener("change", onChange)
}

type Bubble = { id: number; layout: Layout; spot: number; question: number; x: number; top: number }

const random = (min: number, max: number) => min + Math.random() * (max - min)
const shuffled = <T,>(items: T[]) => [...items].sort(() => Math.random() - 0.5)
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
  // The bubbles as last set, for the timers to decide what comes next without waiting for a render
  const latest = useRef<Bubble[]>([])
  const sequence = useRef(0)

  useEffect(() => {
    const spots = SPOTS[layout]
    const show = (next: Bubble[]) => {
      latest.current = next
      setBubbles(next)
    }
    const bubbleAt = (spot: number, question: number, still = false): Bubble => ({
      id: sequence.current++,
      layout,
      spot,
      question,
      x: still ? 0 : random(-JITTER[layout].x, JITTER[layout].x),
      top: still ? 0 : random(0, JITTER[layout].top),
    })
    // With reduced motion the first questions sit still, one per spot, from the start
    if (reduceMotion) {
      show(spots.map((_, i) => bubbleAt(i, i, true)))
      return
    }
    // A layout change moves every spot: start again from an empty field
    if (latest.current.some((bubble) => bubble.layout !== layout)) show([])
    // Paused off screen
    if (!inView) return

    const timers = new Set<ReturnType<typeof setTimeout>>()
    const later = (run: () => void, delay: number) => {
      const timer = setTimeout(() => {
        timers.delete(timer)
        run()
      }, delay)
      timers.add(timer)
    }
    /** Spots waiting for their next bubble: not picked to empty again meanwhile */
    const refilling = new Set<number>()
    const fill = (spot: number) => {
      refilling.delete(spot)
      const current = latest.current
      if (current.some((bubble) => bubble.spot === spot)) return
      const unused = questions.map((_, i) => i).filter((i) => !current.some((bubble) => bubble.question === i))
      show([...current, bubbleAt(spot, pick(unused))])
    }

    // Empty spots first fill one after the other, in a random order, quickly
    const empty = spots.map((_, i) => i).filter((i) => !latest.current.some((bubble) => bubble.spot === i))
    let filled = 150
    for (const spot of shuffled(empty)) {
      refilling.add(spot)
      later(() => fill(spot), filled)
      filled += random(180, 320)
    }

    // Then, every second or so, one or two bubbles fade out, and each comes back with a new question a moment later
    const cycle = () => {
      const settled = latest.current.filter((bubble) => !refilling.has(bubble.spot))
      const gone = shuffled(settled).slice(0, Math.random() < 0.4 ? 2 : 1)
      if (gone.length) {
        show(latest.current.filter((bubble) => !gone.includes(bubble)))
        for (const bubble of gone) {
          refilling.add(bubble.spot)
          later(() => fill(bubble.spot), random(350, 1100))
        }
      }
      later(cycle, random(800, 1600))
    }
    // The first change follows the last bubble in, with no pause in between
    later(cycle, filled + 250)

    return () => {
      for (const timer of timers) clearTimeout(timer)
    }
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
              // A speech bubble: the corner on the side it leans to is the tail, and it grows out of it
              const leansLeft = spot.x < 50
              return (
                // The row, across the whole field: the bubble is centred on its spot within it
                <motion.div
                  key={bubble.id}
                  style={{ top: `${spot.top + bubble.top}%` }}
                  exit={{ opacity: 0, transition: { duration: 0.25, ease: "easeIn" } }}
                  className="absolute inset-x-0 flex justify-center"
                >
                  <motion.div
                    style={{ left: `${spot.x - 50 + bubble.x}%` }}
                    initial={{ opacity: 0, scale: 0.6, y: 12 }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      y: 0,
                      transition: { type: "spring", bounce: 0.35, duration: 0.5 },
                    }}
                    exit={{ scale: 0.9, transition: { duration: 0.25, ease: "easeIn" } }}
                    className={cn(
                      "relative flex max-w-[85%] items-center gap-3 rounded-rectangles border border-white/50 bg-background-blur px-4 py-3 backdrop-blur-md xl:max-w-none xl:gap-4 xl:px-5 xl:py-4",
                      leansLeft ? "origin-bottom-left rounded-bl-md" : "origin-bottom-right rounded-br-md"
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
