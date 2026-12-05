/**
 * The Politecnico's academic calendar 2026/2027, from the university's own PDF. Dates are written `YYYY-MM-DD`; every
 * day of the year is worked out from them (see `buildMonths`), so the page can't disagree with itself.
 */

/** What a day is. `saturday` and `sunday` are worked out; the rest comes from the lists below. */
export type DayKind =
  | "lesson"
  | "exam"
  | "midterm"
  | "activity"
  | "oral"
  | "master"
  | "bachelor"
  | "vacation"
  | "holiday"
  | "saturday"

export type RangeKind = "exam" | "midterm" | "activity" | "oral" | "vacation"

/** What a day or a stretch of days is called in the messages (`calendario.names.<key>`, `calendario.ranges.<key>`) */
export type NameKey =
  | "firstSemester"
  | "secondSemester"
  | "saintAmbrose"
  | "immaculate"
  | "christmas"
  | "stStephen"
  | "newYear"
  | "epiphany"
  | "easterMonday"
  | "labourDay"
  | "republicDay"
  | "allSaints"
  | "easter"
  | "liberation"
  | "assumption"

export type RangeKey =
  | "winterSession"
  | "summerSession"
  | "septemberSession"
  | "winterActivity"
  | "summerActivity"
  | "septemberActivity"
  | "summerOral"
  | "midterm1"
  | "midterm2"
  | "christmasBreak"
  | "easterBreak"
  | "summerBreak"

/** A stretch of days, with the key of its name in the messages (`calendario.ranges.<key>`) */
export type Range = { key: RangeKey; kind: RangeKind; from: string; to: string }

/** Where the semesters' lessons start and end */
export const SEMESTERS = [
  { key: "first", from: "2026-09-14", to: "2026-12-23" },
  { key: "second", from: "2027-02-22", to: "2027-06-05" },
] as const

/** The first and last day shown */
export const YEAR = { from: "2026-09-14", to: "2027-09-11" }

/** Exam sessions, in order. The other kinds of range are in `OTHER_RANGES`. */
export const SESSIONS = [
  {
    key: "winter",
    from: "2027-01-11",
    to: "2027-02-17",
    // Days with neither lessons nor exams, right after the session
    activity: { from: "2027-02-18", to: "2027-02-20" },
    oral: null,
  },
  {
    key: "summer",
    from: "2027-06-10",
    to: "2027-07-31",
    activity: { from: "2027-06-07", to: "2027-06-09" },
    // Oral exams, when the written one needs them, in the last week
    oral: { from: "2027-07-26", to: "2027-07-31" },
  },
  {
    key: "september",
    from: "2027-08-25",
    to: "2027-09-09",
    activity: { from: "2027-09-10", to: "2027-09-11" },
    oral: null,
  },
] as const

export const MIDTERMS = [
  { key: "midterm1", from: "2026-10-29", to: "2026-11-02" },
  { key: "midterm2", from: "2027-04-09", to: "2027-04-13" },
] as const

export const VACATIONS = [
  { key: "christmas", from: "2026-12-24", to: "2027-01-05" },
  { key: "easter", from: "2027-03-26", to: "2027-03-30" },
  { key: "summer", from: "2027-08-02", to: "2027-08-24" },
] as const

/** Every range that isn't a day of lessons, as it is painted on the days (a later one wins over an earlier one) */
export const OTHER_RANGES: Range[] = [
  ...VACATIONS.map(({ key, from, to }): Range => ({ key: `${key}Break` as const, kind: "vacation", from, to })),
  ...MIDTERMS.map(({ key, from, to }): Range => ({ key, kind: "midterm", from, to })),
  ...SESSIONS.flatMap(({ key, from, to, activity, oral }): Range[] => [
    { key: `${key}Activity` as const, kind: "activity", ...activity },
    { key: `${key}Session` as const, kind: "exam", from, to },
    ...(oral ? [{ key: "summerOral" as const, kind: "oral" as const, ...oral }] : []),
  ]),
]

/** Graduation days: the territorial campuses (Cremona, Mantova, Piacenza, Lecco) and Milan graduate on two days */
export type Graduation = { level: "bachelor" | "master"; territorial: string; milan: string }
export const GRADUATIONS: Graduation[] = [
  { level: "bachelor", milan: "2026-09-29", territorial: "2026-09-30" },
  { level: "master", territorial: "2026-10-20", milan: "2026-10-21" },
  { level: "master", territorial: "2026-12-15", milan: "2026-12-16" },
  { level: "bachelor", territorial: "2027-03-10", milan: "2027-03-11" },
  { level: "master", territorial: "2027-04-07", milan: "2027-04-08" },
  { level: "bachelor", milan: "2027-07-13", territorial: "2027-07-14" },
  { level: "master", territorial: "2027-07-21", milan: "2027-07-22" },
]

/** Days off that aren't a Sunday (Sundays are always off), with the key of their name (`calendario.names.<key>`) */
export const HOLIDAYS: Record<string, NameKey> = {
  "2026-12-07": "saintAmbrose",
  "2026-12-08": "immaculate",
  "2026-12-25": "christmas",
  "2026-12-26": "stStephen",
  "2027-01-01": "newYear",
  "2027-01-06": "epiphany",
  "2027-03-29": "easterMonday",
  "2027-05-01": "labourDay",
  "2027-06-02": "republicDay",
}

/** Sundays with a name of their own, which the calendar prints */
export const NAMED_SUNDAYS: Record<string, NameKey> = {
  "2026-11-01": "allSaints",
  "2027-03-28": "easter",
  "2027-04-25": "liberation",
  "2027-08-15": "assumption",
}

/** Jewish holidays: no exam is set on these days */
export const JEWISH_HOLIDAYS = new Set([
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

export type Day = {
  iso: string
  /** 1–31 */
  day: number
  /** 0 is Monday */
  weekday: number
  kind: DayKind
  /** The key of what the day is called, if it has a name: a holiday, or the first day of a semester */
  name?: NameKey
  jewish: boolean
  /** The site that graduates this day */
  graduation?: "milan" | "territorial"
}

export type Month = {
  /** `2026-09` */
  key: string
  year: number
  /** 1–12 */
  month: number
  /** What goes on in it besides lessons, in date order */
  events: MonthEvent[]
  days: Day[]
}

export type MonthEvent =
  | { type: "range"; key: RangeKey; kind: RangeKind; from: string; to: string }
  | { type: "graduation"; level: "bachelor" | "master"; site: "milan" | "territorial"; date: string }
  | { type: "holiday"; key: NameKey; date: string }
  | { type: "semester"; key: NameKey; date: string }

/** `2027-01-05` as a Date at noon UTC, which is the same day in Milan and anywhere else */
export function parseDate(iso: string) {
  const [year = 0, month = 1, day = 1] = iso.split("-").map(Number)
  return new Date(Date.UTC(year, month - 1, day, 12))
}

function isoOf(date: Date) {
  return date.toISOString().slice(0, 10)
}

function inRange(iso: string, from: string, to: string) {
  // ISO dates sort as text
  return iso >= from && iso <= to
}

/** Whole days from one date to another, both included */
export function daysBetween(from: string, to: string) {
  return Math.round((parseDate(to).getTime() - parseDate(from).getTime()) / 86_400_000) + 1
}

const graduationDays = new Map<string, { level: Graduation["level"]; site: "milan" | "territorial" }>(
  GRADUATIONS.flatMap(({ level, territorial, milan }) => [
    [territorial, { level, site: "territorial" as const }],
    [milan, { level, site: "milan" as const }],
  ])
)

function kindOf(iso: string, weekday: number): Pick<Day, "kind" | "name" | "graduation"> {
  const holiday = HOLIDAYS[iso] ?? NAMED_SUNDAYS[iso]
  if (holiday) return { kind: "holiday", name: holiday }
  if (weekday === 6) return { kind: "holiday" }

  const graduation = graduationDays.get(iso)
  if (graduation) return { kind: graduation.level, graduation: graduation.site }

  const range = [...OTHER_RANGES].reverse().find((candidate) => inRange(iso, candidate.from, candidate.to))
  if (range) return { kind: range.kind }

  const semester = SEMESTERS.find(({ from, to }) => inRange(iso, from, to))
  const name = semester?.from === iso ? (`${semester.key}Semester` as const) : undefined
  // No lessons on Saturdays
  return { kind: weekday === 5 || !semester ? "saturday" : "lesson", name }
}

function eventsOf(days: Day[]): MonthEvent[] {
  const first = days.at(0)?.iso ?? ""
  const last = days.at(-1)?.iso ?? ""
  const events: (MonthEvent & { sort: string })[] = []

  for (const range of OTHER_RANGES) {
    if (range.from <= last && range.to >= first)
      events.push({
        type: "range",
        ...range,
        from: range.from < first ? first : range.from,
        to: range.to > last ? last : range.to,
        sort: range.from,
      })
  }
  for (const { level, territorial, milan } of GRADUATIONS) {
    for (const [site, date] of [
      ["milan", milan],
      ["territorial", territorial],
    ] as const)
      if (inRange(date, first, last)) events.push({ type: "graduation", level, site, date, sort: date })
  }
  for (const day of days) {
    if (day.name && day.kind === "holiday" && day.weekday !== 6 && day.name !== "allSaints")
      events.push({ type: "holiday", key: day.name, date: day.iso, sort: day.iso })
    if (day.name === "firstSemester" || day.name === "secondSemester")
      events.push({ type: "semester", key: day.name, date: day.iso, sort: day.iso })
  }
  return events.sort((a, b) => a.sort.localeCompare(b.sort)).map(({ sort: _sort, ...event }) => event as MonthEvent)
}

/** Every month from the first to the last day of the calendar, each with its days */
export function buildMonths(): Month[] {
  const months: Month[] = []
  const end = parseDate(YEAR.to)
  for (let cursor = parseDate(YEAR.from); cursor <= end; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
    const iso = isoOf(cursor)
    const key = iso.slice(0, 7)
    let month = months[months.length - 1]
    if (month?.key !== key) {
      month = { key, year: cursor.getUTCFullYear(), month: cursor.getUTCMonth() + 1, events: [], days: [] }
      months.push(month)
    }
    const weekday = (cursor.getUTCDay() + 6) % 7
    const { kind, name, graduation } = kindOf(iso, weekday)
    month.days.push({
      iso,
      day: cursor.getUTCDate(),
      weekday,
      kind,
      name,
      graduation,
      jewish: JEWISH_HOLIDAYS.has(iso),
    })
  }
  for (const month of months) month.events = eventsOf(month.days)
  return months
}
