import { useTranslations } from "use-intl"
import { CardHoverBackground } from "@/components/card-icon/hover-background"
import TabsNavigation from "@/components/tabs"
import { Tabs } from "@/components/tabs/tabs"
import { TabsContent } from "@/components/tabs/tabs-content"
import { useEasedHeight } from "@/components/tabs/use-eased-height"
import { type Course, type Holder, type Term, usePeopleText } from "@/lib/people"
import { cn } from "@/lib/utils"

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
    <li className="group/card relative isolate flex flex-col gap-3 overflow-hidden rounded-2xl border border-edge/70 bg-surface/45 p-4 sm:p-5">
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
            <span aria-hidden className="mt-1.5 size-3 rounded-full border-[3px] border-blue-primary/35 bg-surface" />
            <span className="typo-body-medium text-pretty text-text-primary">{row.name}</span>
            <span className="typo-body-medium whitespace-nowrap text-text-secondary tabular-nums">{row.period}</span>
          </li>
        ))}
      </ol>
    </li>
  )
}

/**
 * Courses by school, one tab each. Engineering alone is twenty courses and the other schools a handful, so switching
 * tab changes the height a lot: the panels' box eases to the new height (`useEasedHeight`).
 */
export function CourseAdmins({ courses }: { courses: Course[] }) {
  const t = useTranslations("storia.people.schools")
  const { box, content, onValueChange } = useEasedHeight()

  return (
    <Tabs defaultValue="ingegneria" onValueChange={onValueChange} className="gap-6">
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
