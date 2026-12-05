import type { Fill, Tail } from "./data"

/**
 * The PDF's colours in the site's palette. The exams are the loudest (green, bold, with a glow), the days off are
 * red, the graduations blue, the vacations hatched, the lessons the quiet glass.
 */
export const FILL_CLASSES: Record<Fill, string> = {
  lesson: "bg-white/70 text-text-primary dark:bg-white/10",
  exam: "bg-green font-semibold text-text-primary shadow-[0_0_10px_-2px_var(--color-green)]",
  oral: "bg-green/30 text-text-primary",
  vacation:
    "bg-grey/20 text-text-primary bg-[repeating-linear-gradient(135deg,transparent_0_4px,color-mix(in_oklab,var(--color-text-secondary)_55%,transparent)_4px_5px)]",
  holiday: "bg-red text-text-accent-darkbg",
  master: "bg-blue-secondary text-text-accent-darkbg",
  bachelor: "bg-blue-primary text-text-primary",
}

export const TAIL_CLASSES: Record<Tail, string> = {
  midterm: "bg-blue-tertiary",
  activity: "bg-blue-tertiary-blur",
}

/** A Saturday's own label, grey, in front of what fills the rest of the day */
export const SATURDAY_CLASSES = "bg-grey/60 text-text-primary"
