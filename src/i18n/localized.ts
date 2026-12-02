import type { Locale } from "./config"

type Localized<Field extends string> = { [K in `${Field}It`]: string | null } & { [K in `${Field}En`]?: string | null }

/**
 * A text the backend stores in both languages (`descriptionIt`, `descriptionEn`), in `locale`. An English text left
 * empty falls back to the Italian one, so the page never shows a hole.
 */
export function localized<Field extends string>(record: Localized<Field>, field: Field, locale: Locale): string {
  const texts = record as Record<string, string | null | undefined>
  const italian = texts[`${field}It`] ?? ""
  if (locale === "it") return italian
  return texts[`${field}En`] || italian
}
