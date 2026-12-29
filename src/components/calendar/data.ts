/**
 * The Politecnico's academic calendar 2026/2027, as the university's own PDF prints it. Dates are written
 * `YYYY-MM-DD`; every day is worked out from the ranges below (see `buildMonths`).
 */

/** What fills a day's cell */
export type Fill = "lesson" | "exam" | "oral" | "vacation" | "holiday" | "master" | "bachelor" | "activity"
/** The second category on a day the PDF prints with two colours */
export type Tail = "midterm" | "activity" | "lesson"
/** Category keys from `calendario.legend` shown as coloured cells */
export type Category = Exclude<Fill, "lesson"> | Tail
/** The small caption some days carry, as the PDF prints it (`calendario.labels.<key>`) */
export type Label = "firstSemester" | "secondSemester" | "christmas" | "easter" | "easterMonday" | "jewish"
/** Which campuses graduate that day (`calendario.sites.<key>`) */
export type Site = "milan" | "territorial"

export type Day = {
  iso: string
  /** 1–31: also the row the day is printed on, so that the same day of every month is on the same line */
  day: number
  /** 0 is Monday */
  weekday: number
  fill: Fill
  tail?: Tail
  label?: Label
  graduation?: Site
}

export type Month = { key: string; year: number; month: number; days: Day[] }

/** The first and last day printed */
const FROM = "2026-09-14"
const TO = "2027-09-11"

const EXAM_SESSIONS: [string, string][] = [
  ["2027-01-11", "2027-02-17"],
  ["2027-06-10", "2027-07-31"],
  ["2027-08-25", "2027-09-09"],
]
const EXAMS_AND_LESSONS: [string, string][] = [["2026-11-03", "2026-11-06"]]
const EXAMS_AND_ACTIVITIES: [string, string][] = [
  ["2027-01-07", "2027-01-09"],
  ["2027-02-18", "2027-02-20"],
  ["2027-06-07", "2027-06-09"],
  ["2027-09-10", "2027-09-10"],
]
const ACTIVITY_ONLY = "2027-09-11"
const MIDTERMS: [string, string][] = [
  ["2026-10-29", "2026-11-02"],
  ["2027-04-09", "2027-04-13"],
]
const ORAL_EXAMS: [string, string][] = [["2027-07-26", "2027-07-31"]]
const VACATIONS: [string, string][] = [
  ["2026-12-24", "2027-01-05"],
  ["2027-03-26", "2027-03-30"],
  ["2027-08-02", "2027-08-24"],
]

/** The territorial campuses (Cremona, Mantova, Piacenza, Lecco) and Milan graduate on two days */
const GRADUATIONS: { level: "bachelor" | "master"; territorial: string; milan: string }[] = [
  { level: "bachelor", milan: "2026-09-29", territorial: "2026-09-30" },
  { level: "master", territorial: "2026-10-20", milan: "2026-10-21" },
  { level: "master", territorial: "2026-12-15", milan: "2026-12-16" },
  { level: "bachelor", territorial: "2027-03-10", milan: "2027-03-11" },
  { level: "master", territorial: "2027-04-07", milan: "2027-04-08" },
  { level: "bachelor", milan: "2027-07-13", territorial: "2027-07-14" },
  { level: "master", territorial: "2027-07-21", milan: "2027-07-22" },
]

/** Days off that aren't a Sunday (Sundays are always off) */
const HOLIDAYS = new Set([
  "2026-12-07",
  "2026-12-08",
  "2026-12-25",
  "2026-12-26",
  "2027-01-01",
  "2027-01-06",
  "2027-03-29",
  "2027-05-01",
  "2027-06-02",
])

/** Jewish holidays, marked in red on the day */
const JEWISH_HOLIDAYS = new Set([
  "2026-09-21",
  "2026-09-26",
  "2026-10-02",
  "2026-10-03",
  "2027-01-23",
  "2027-03-23",
  "2027-04-22",
  "2027-04-23",
  "2027-04-28",
  "2027-04-29",
])

const LABELS: Record<string, Label> = {
  "2026-09-14": "firstSemester",
  "2027-02-22": "secondSemester",
  "2026-12-25": "christmas",
  "2027-03-28": "easter",
  "2027-03-29": "easterMonday",
}

const graduationDays = new Map<string, { level: "bachelor" | "master"; site: Site }>(
  GRADUATIONS.flatMap(({ level, territorial, milan }) => [
    [territorial, { level, site: "territorial" }],
    [milan, { level, site: "milan" }],
  ])
)

const within = (iso: string, ranges: [string, string][]) => ranges.some(([from, to]) => iso >= from && iso <= to)

function dayOf(date: Date): Day {
  const iso = date.toISOString().slice(0, 10)
  const weekday = (date.getUTCDay() + 6) % 7
  const day: Day = { iso, day: date.getUTCDate(), weekday, fill: "lesson", label: LABELS[iso] }

  if (weekday === 6 || HOLIDAYS.has(iso)) day.fill = "holiday"
  else if (graduationDays.has(iso)) {
    const graduation = graduationDays.get(iso)
    if (graduation) Object.assign(day, { fill: graduation.level, graduation: graduation.site })
  } else if (within(iso, VACATIONS)) day.fill = "vacation"
  else if (within(iso, ORAL_EXAMS)) day.fill = "oral"
  else if (within(iso, EXAM_SESSIONS)) day.fill = "exam"
  else if (within(iso, EXAMS_AND_LESSONS)) Object.assign(day, { fill: "exam", tail: "lesson" })
  else if (within(iso, EXAMS_AND_ACTIVITIES)) Object.assign(day, { fill: "exam", tail: "activity" })
  else if (iso === ACTIVITY_ONLY) day.fill = "activity"
  else if (within(iso, MIDTERMS)) day.tail = "midterm"

  if (JEWISH_HOLIDAYS.has(iso)) day.label = "jewish"
  return day
}

/** The non-default categories painted on a day, in legend key order; empty on regular lesson days */
export function dayCategories(day: Pick<Day, "fill" | "tail">): Category[] {
  const categories: Category[] = []
  if (day.fill !== "lesson") categories.push(day.fill)
  if (day.tail) categories.push(day.tail)
  return categories
}

/** `2027-01-05` as a Date at noon UTC, which is the same day in Milan and anywhere else */
export function parseDate(iso: string) {
  const [year = 0, month = 1, day = 1] = iso.split("-").map(Number)
  return new Date(Date.UTC(year, month - 1, day, 12))
}

/** Every month from the first to the last day printed, each with its days */
export function buildMonths(): Month[] {
  const months: Month[] = []
  const end = parseDate(TO)
  for (const cursor = parseDate(FROM); cursor <= end; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
    const day = dayOf(cursor)
    const key = day.iso.slice(0, 7)
    let month = months.at(-1)
    if (month?.key !== key) {
      month = { key, year: cursor.getUTCFullYear(), month: cursor.getUTCMonth() + 1, days: [] }
      months.push(month)
    }
    month.days.push(day)
  }
  return months
}
