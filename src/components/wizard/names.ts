import { getLevel, getSchool } from "@/components/wizard/constants"
import { type I18nContext, translate } from "@/i18n"
import { humanizeSlug } from "@/utils/labels"

/**
 * The names of a wizard step's school, level and course in the page's language, for its title and description outside
 * components (`head`, loaders). Undefined for a school or level that doesn't exist.
 */
export function stepNames(
  context: I18nContext,
  { school: schoolSlug, level: levelSlug, course }: { school: string; level: string; course?: string }
) {
  const t = translate(context, "gruppi")
  const school = getSchool(schoolSlug)
  const level = getLevel(schoolSlug, levelSlug)
  if (!school || !level) return undefined
  return {
    school: t(`schools.${school.key}`),
    level: t(`levels.${level.key}.name`),
    levelInSentence: t(`levels.${level.key}.inSentence`),
    // Course names exist only in Italian
    course: course ? humanizeSlug(course) : "",
  }
}

/** The name of a school in the page's language, outside components; undefined for one that doesn't exist */
export function schoolName(context: I18nContext, schoolSlug: string) {
  const school = getSchool(schoolSlug)
  return school && translate(context, "gruppi")(`schools.${school.key}`)
}
