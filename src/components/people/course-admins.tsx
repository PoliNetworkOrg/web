import { useEffect, useRef } from "react"
import { useTranslations } from "use-intl"
import { CardHoverBackground } from "@/components/card-icon/hover-background"
import TabsNavigation from "@/components/tabs"
import { Tabs } from "@/components/tabs/tabs"
import { TabsContent } from "@/components/tabs/tabs-content"
import { type Course, type Holder, type Term, usePeopleText } from "@/lib/people"
import { cn } from "@/lib/utils"
import { useReducedMotion } from "@/utils/motion"

const SCHOOLS = ["ingegneria", "design", "architettura"] as const

type School = (typeof SCHOOLS)[number]

const ARCHITECTURE = ["Progettazione dell’Architettura", "Urbanistica", "Management of Built Environment"]

function schoolOf(course: string): School {
  if (course.startsWith("Design")) return "design"
  if (ARCHITECTURE.includes(course)) return "architettura"
  return "ingegneria"
}

/** Consecutive terms of the same person become one span, from their first year to their last */
function byPerson(course: Course, text: ReturnType<typeof usePeopleText>) {
  const rows: { name: string; first: Term; last: Term }[] = []
  for (const term of course.terms) {
    const name = term.people.map((person: Holder) => text.name(person)).join(", ")
    const previous = rows.at(-1)
    if (previous?.name === name) previous.last = term
    else rows.push({ name, first: term, last: term })
  }
  return rows.map(({ name, first, last }) => ({
    name,
    period: text.period({ from: first.from, to: last.to ?? last.from }),
  }))
}

/**
 * One card per course: its admin leads in order on a short line, like the terms on the other lists of /storia, with
 * the years aligned on the right so they read as a column.
 */
function CourseCard({ course }: { course: Course }) {
  const rows = byPerson(course, usePeopleText())
  return (
    <li className="group/card relative isolate flex flex-col gap-3 overflow-hidden rounded-2xl border border-white/70 bg-white/45 p-4 sm:p-5">
      <CardHoverBackground />
      <h4 className="typo-title-medium relative z-10 text-balance text-text-primary">{course.name}</h4>
      <ol
        className={cn(
          "relative z-10 flex flex-col gap-2",
          // The line joins the first node to the last, through the gaps between the rows
          rows.length > 1 &&
            "before:absolute before:top-2.5 before:bottom-2.5 before:left-[5px] before:w-0.5 before:rounded-full before:bg-blue-primary/20"
        )}
      >
        {rows.map((row) => (
          <li
            key={`${row.name}:${row.period}`}
            className="relative grid grid-cols-[0.75rem_minmax(0,1fr)_auto] items-start gap-x-3"
          >
            <span aria-hidden className="mt-1.5 size-3 rounded-full border-[3px] border-blue-primary/35 bg-white" />
            <span className="typo-body-medium text-pretty text-text-primary">{row.name}</span>
            <span className="typo-body-medium whitespace-nowrap text-text-secondary tabular-nums">{row.period}</span>
          </li>
        ))}
      </ol>
    </li>
  )
}

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)"

/**
 * Courses by school, one tab each. Engineering alone is twenty courses and the other schools a handful, so switching
 * tab changes the height a lot: the panels' box eases from the old height to the new one instead of jumping, and
 * everything below it on the page follows smoothly.
 */
export function CourseAdmins({ courses }: { courses: Course[] }) {
  const t = useTranslations("storia.people.schools")
  const reduceMotion = useReducedMotion()
  /** The box that eases its height; `content` inside it is the panels at their own height */
  const box = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  /** From a switch until the box has reached the new panel's height */
  const switching = useRef(false)
  const running = useRef<Animation | null>(null)
  const fallback = useRef<number | undefined>(undefined)
  // Back to the content's own height, so a resized window or a reflow never leaves it stuck
  const release = useRef(() => {
    switching.current = false
    running.current = null
    box.current?.style.removeProperty("height")
    box.current?.style.removeProperty("overflow")
  }).current

  // Radix swaps the panels a render after the tab changes, so the new height is known when the content resizes
  useEffect(() => {
    const el = box.current
    const inner = content.current
    if (!el || !inner) return
    const observer = new ResizeObserver(() => {
      if (!switching.current) return
      // From wherever the box is, mid-animation too: a quick second switch carries on from there
      const start = el.offsetHeight
      const end = inner.offsetHeight
      running.current?.cancel()
      // `fill` holds the end height until `release` hands the box back to its content
      const animation = el.animate([{ height: `${start}px` }, { height: `${end}px` }], {
        duration: 380,
        easing: EASE,
        fill: "forwards",
      })
      running.current = animation
      animation.finished.then(
        () => {
          // A later switch owns the box now
          if (running.current !== animation) return
          animation.cancel()
          release()
        },
        () => undefined
      )
    })
    observer.observe(inner)
    return () => {
      observer.disconnect()
      running.current?.cancel()
      window.clearTimeout(fallback.current)
    }
  }, [release])

  return (
    <Tabs
      defaultValue="ingegneria"
      onValueChange={() => {
        const el = box.current
        if (!el || reduceMotion) return
        // Held at the height it has now until the new panel is in place: read before stopping a running animation
        const height = el.offsetHeight
        running.current?.cancel()
        running.current = null
        el.style.height = `${height}px`
        el.style.overflow = "hidden"
        switching.current = true
        // Two panels of the same height never resize the content: let the box go anyway
        window.clearTimeout(fallback.current)
        fallback.current = window.setTimeout(() => {
          if (switching.current && !running.current) release()
        }, 500)
      }}
      className="gap-6"
    >
      <TabsNavigation items={SCHOOLS.map((value) => ({ value, label: t(value) }))} />
      <div ref={box}>
        <div ref={content}>
          {SCHOOLS.map((school) => (
            <TabsContent key={school} value={school} className="focus-visible:ring-inset">
              <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
                {courses
                  .filter((course) => schoolOf(course.name) === school)
                  .map((course) => (
                    <CourseCard key={course.name} course={course} />
                  ))}
              </ul>
            </TabsContent>
          ))}
        </div>
      </div>
    </Tabs>
  )
}
