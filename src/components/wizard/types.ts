import type { IconType } from "react-icons"
import type { Messages } from "@/i18n/messages"

/** The key of a school's name in the `gruppi.schools` messages */
export type SchoolKey = keyof Messages["gruppi"]["schools"]
/** The key of a level's names in the `gruppi.levels` messages */
export type LevelKey = keyof Messages["gruppi"]["levels"]

/**
 * `name` is the Italian name, as `missingLinkTargetFromPath` writes it; pages show the one in their language, from
 * `gruppi.schools.<key>` (and `gruppi.levels.<key>`)
 */
export type School = { slug: string; key: SchoolKey; name: string }
/** `icon` tells the levels apart at a glance, in the wizard and in the missing-link report */
export type Level = { slug: string; key: LevelKey; name: string; icon: IconType }

export type CourseSearchParams = {
  campus?: string
  lang?: string
}
