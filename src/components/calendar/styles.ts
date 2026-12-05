import type { DayKind } from "./data"

/** The panel every block of the page sits on: the site's glass, a touch more opaque so the colours read */
export const PANEL = "rounded-rectangles border-white/50 bg-background-blur p-5 sm:p-6"

/**
 * One colour per kind of day, from the site's palette. The exams are the loudest (green, bold, with a glow), the days
 * that matter next to them in blue, the days off in red and in hatched grey, and the lessons stay quiet.
 */
export const KIND_CLASSES: Record<DayKind, string> = {
  exam: "bg-green font-semibold text-text-primary shadow-[0_0_14px_-2px_var(--color-green)]",
  oral: "bg-green/30 text-text-primary ring-1 ring-green ring-inset",
  midterm: "bg-blue-tertiary text-text-accent-lightbg",
  activity: "bg-blue-tertiary-blur text-text-primary",
  bachelor: "bg-blue-primary font-semibold text-text-primary",
  master: "bg-blue-secondary font-semibold text-text-accent-darkbg",
  holiday: "bg-red text-text-accent-darkbg",
  vacation:
    "bg-grey/20 text-text-primary bg-[repeating-linear-gradient(135deg,transparent_0_4px,color-mix(in_oklab,var(--color-text-secondary)_55%,transparent)_4px_5px)]",
  lesson: "bg-white/60 text-text-primary dark:bg-white/10",
  saturday: "bg-grey/30 text-text-secondary",
}

/** In the legend's order: what matters most first */
export const KINDS: DayKind[] = [
  "exam",
  "oral",
  "midterm",
  "activity",
  "bachelor",
  "master",
  "lesson",
  "saturday",
  "vacation",
  "holiday",
]
