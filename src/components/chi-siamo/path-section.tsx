import { MotionConfig, motion, useInView } from "motion/react"
import { useEffect, useRef, useState } from "react"
import { FiBook, FiClipboard, FiFileText, FiGift, FiUser, FiUserCheck } from "react-icons/fi"
import { Glass } from "@/components/glass"
import { GradientIcon } from "@/components/gradient-icon"
import { CONTAINER, SECTION_LEAD, SECTION_TITLE } from "@/components/layout/page"
import { cn } from "@/lib/utils"
import { useReducedMotion } from "@/utils/motion"

const steps = [
  { title: "TOL", description: "Simulazioni, guide e consigli per affrontarlo al meglio.", icon: FiBook },
  { title: "Ammissione", description: "Graduatorie, scadenze e tutto ciò che serve per iniziare.", icon: FiClipboard },
  { title: "Primo anno", description: "Orientamento, gruppi, risorse e supporto tra studenti.", icon: FiUser },
  { title: "Esami", description: "Appunti, temi, consigli e strumenti per prepararti meglio.", icon: FiFileText },
  { title: "Indirizzo", description: "Informazioni chiare per decidere il tuo futuro al PoliMi.", icon: FiUserCheck },
  { title: "Laurea", description: "Fino al traguardo, insieme.", icon: FiGift },
] as const

const LAST = steps.length - 1
/** Time between highlighted steps; the complete path remains highlighted. */
const STEP_EVERY = 700
const EASE_OUT = [0.22, 1, 0.36, 1] as const
/** From lg the path runs across and plays on its own; below, it runs down the page and follows the scroll */
const ACROSS = "(min-width: 64rem)"
/** On phones a step is reached when its icon's centre passes this fraction of the viewport's height */
const READING_LINE = 0.6

/**
 * Whether the path follows the scroll: below lg, unless motion is reduced (then it is shown complete). `null` until the
 * screen has been measured, after the first render: neither mode starts before it is known
 */
function useFollowsScroll(reduceMotion: boolean) {
  const [down, setDown] = useState<boolean | null>(null)
  useEffect(() => {
    const media = matchMedia(ACROSS)
    const sync = () => setDown(!media.matches)
    sync()
    media.addEventListener("change", sync)
    return () => media.removeEventListener("change", sync)
  }, [])
  return down === null ? null : down && !reduceMotion
}

export function PathSection() {
  const ref = useRef<HTMLOListElement>(null)
  const inView = useInView(ref, { amount: 0.1 })
  const reduceMotion = useReducedMotion()
  // The highlighted step (-1: not started).
  const [active, setActive] = useState(-1)
  const reachedStep = useRef(-1)
  const followsScroll = useFollowsScroll(reduceMotion)
  const icons = useRef<(HTMLDivElement | null)[]>([])
  const bars = useRef<(HTMLSpanElement | null)[]>([])

  // Phones: the step whose icon has passed the reading line is reached, and each line fills as the reading line moves
  // from its step to the next, both ways. The fills are written to the bars directly, not rendered on every frame
  useEffect(() => {
    if (!followsScroll) return
    let frame = 0
    const update = () => {
      frame = 0
      const line = window.innerHeight * READING_LINE
      const centres = icons.current.map((icon) => {
        const box = icon?.getBoundingClientRect()
        return box ? box.top + box.height / 2 : Number.POSITIVE_INFINITY
      })
      let reached = -1
      for (const [index, centre] of centres.entries()) if (centre <= line) reached = index
      for (const [index, bar] of bars.current.entries()) {
        if (!bar || index >= LAST) continue
        const from = centres[index]
        const to = centres[index + 1]
        if (from === undefined || to === undefined || to <= from) continue
        const fill = Math.min(1, Math.max(0, (line - from) / (to - from)))
        bar.style.setProperty("--fill", String(fill))
      }
      setActive(reached)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [followsScroll])

  // From lg, or with reduced motion: the steps light up one after the other once the section is in view
  useEffect(() => {
    if (followsScroll !== false || !inView) return
    // Reduced motion: show the complete path.
    if (reduceMotion) {
      reachedStep.current = LAST
      setActive(LAST)
      return
    }
    if (reachedStep.current === LAST) return
    let step = Math.max(0, reachedStep.current)
    let timer: ReturnType<typeof setTimeout>
    const advance = () => {
      step++
      reachedStep.current = step
      setActive(step)
      if (step < LAST) timer = setTimeout(advance, STEP_EVERY)
    }
    // Start highlighting the steps when the section enters the viewport.
    reachedStep.current = step
    setActive(step)
    timer = setTimeout(advance, STEP_EVERY)
    return () => clearTimeout(timer)
  }, [followsScroll, inView, reduceMotion])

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

      <MotionConfig reducedMotion="user">
        <div className="relative">
          <ol ref={ref} className="grid gap-10 lg:grid-cols-6 lg:gap-6">
            {steps.map((step, index) => {
              const reached = index <= active
              return (
                <li
                  key={step.title}
                  className="relative flex items-start gap-4 lg:flex-col lg:items-center lg:text-center"
                >
                  {index < LAST && (
                    // The line to the next step: down on phones, across from lg.
                    <span
                      aria-hidden
                      className="-bottom-10 absolute top-21 left-10 w-1 overflow-hidden rounded-full bg-blue-primary/25 lg:top-10 lg:bottom-auto lg:left-[calc(50%+2.625rem)] lg:h-1 lg:w-[calc(100%-3.75rem)]"
                    >
                      {/* `--fill` grows the bar down on phones and across from lg */}
                      {followsScroll ? (
                        // set by the scroll (see above): it follows the page, with no animation of its own
                        <span
                          ref={(bar) => {
                            bars.current[index] = bar
                          }}
                          className="block size-full origin-top scale-y-(--fill) rounded-full bg-blue-primary [--fill:0]"
                        />
                      ) : (
                        <motion.span
                          className="block size-full origin-top scale-x-100 scale-y-(--fill) rounded-full bg-blue-primary lg:origin-left lg:scale-x-(--fill) lg:scale-y-100"
                          initial={{ "--fill": 0 } as Record<string, number>}
                          animate={{ "--fill": index < active ? 1 : 0 } as Record<string, number>}
                          // `MotionConfig reducedMotion` leaves CSS variables alone: with reduced motion the bars just appear
                          transition={reduceMotion ? { duration: 0 } : { duration: 0.6, ease: EASE_OUT }}
                        />
                      )}
                    </span>
                  )}
                  <div
                    ref={(icon) => {
                      icons.current[index] = icon
                    }}
                    className="relative shrink-0"
                  >
                    <Glass
                      className={cn(
                        "flex size-21 items-center justify-center rounded-rectangles border-white/50 bg-background-blur p-0 transition-[background-color,border-color,scale] duration-500 motion-reduce:transition-none",
                        reached && "border-white bg-white/70",
                        index === active && "scale-105"
                      )}
                    >
                      <GradientIcon icon={step.icon} className="size-14" />
                    </Glass>
                  </div>
                  <div className="flex flex-col gap-2 pt-2 lg:pt-0">
                    <h3 className="typo-title-large text-balance bg-linear-to-b from-blue-secondary to-blue-primary bg-clip-text text-transparent">
                      {step.title}
                    </h3>
                    <p className="typo-body-medium">{step.description}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </MotionConfig>
    </section>
  )
}
