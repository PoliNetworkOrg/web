import type { Locale } from "./config"

type Localized<Field extends string> = { [K in `${Field}It`]: string | null } & { [K in `${Field}En`]?: string | null }

/**
 * A text the backend stores in both languages (`descriptionIt`, `descriptionEn`), in `locale`. An English text left
 * empty falls back to the Italian one, so the page never shows a hole.
 */
export function localized<Field extends string>(record: Localized<Field>, field: Field, locale: Locale): string {
  const texts = record as Record<string, string | null | undefined>
  return inLocale(texts[`${field}It`], texts[`${field}En`], locale)
}

/**
 * The same choice for a text whose Italian field has no suffix (`title` with `titleEn`): the English one in English,
 * else the Italian one.
 */
export function inLocale(
  italian: string | null | undefined,
  english: string | null | undefined,
  locale: Locale
): string {
  if (locale === "it") return italian ?? ""
  return english || (italian ?? "")
}
