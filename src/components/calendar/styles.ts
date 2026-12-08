import type { Fill, Tail } from "./data"

/**
 * The PDF's colours, softened: pale tints that sit quietly on the glass, and in the dark theme the same hues as
 * translucent washes. The exams are the only ones a touch heavier, since they are what people look for.
 */
export const FILL_CLASSES: Record<Fill, string> = {
  lesson: "bg-white/70 text-text-primary dark:bg-white/10",
  exam: "bg-emerald-200/90 font-medium text-text-primary dark:bg-emerald-400/30",
  oral: "bg-emerald-100/80 text-text-primary dark:bg-emerald-400/15",
  vacation: "bg-amber-200/80 text-text-primary dark:bg-amber-300/25",
  holiday: "bg-rose-300/70 text-text-primary dark:bg-rose-400/35",
  master: "bg-violet-300/70 text-text-primary dark:bg-violet-400/40",
  bachelor: "bg-indigo-300/70 text-text-primary dark:bg-indigo-400/40",
  activity: "bg-sky-200/90 text-text-primary dark:bg-sky-300/30",
}

export const TAIL_CLASSES: Record<Exclude<Tail, "lesson">, string> = {
  midterm: "bg-orange-200/80 dark:bg-orange-300/30",
  activity: FILL_CLASSES.activity,
}

/** A Saturday's own label, grey, in front of what fills the rest of the day */
export const SATURDAY_CLASSES = "bg-slate-200/90 text-text-primary dark:bg-white/20"
