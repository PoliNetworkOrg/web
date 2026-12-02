/** The languages of the site. Italian is the default: its pages have no prefix (`/team`), English ones `/en` (`/en/team`). */
export const LOCALES = ["it", "en"] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = "it"

/** The language the visitor last chose with the switcher or the suggestion banner. Read only in the browser. */
export const LOCALE_COOKIE = "locale"

/** Each language named in itself, as the switcher shows it */
export const LOCALE_NAMES: Record<Locale, string> = { it: "Italiano", en: "English" }

/** For `og:locale` */
export const OG_LOCALES: Record<Locale, string> = { it: "it_IT", en: "en_US" }

export function isLocale(value: unknown): value is Locale {
  return LOCALES.includes(value as Locale)
}

/**
 * The language of a public path and the path the routes know it by: `/en/team` is the English `/team`, `/team` the
 * Italian one. `/en` alone is the English home page.
 */
export function splitLocalePath(pathname: string): { locale: Locale; pathname: string } {
  const [, first, ...rest] = pathname.split("/")
  if (first && first !== DEFAULT_LOCALE && isLocale(first)) return { locale: first, pathname: `/${rest.join("/")}` }
  return { locale: DEFAULT_LOCALE, pathname }
}

/** The public path of a route's path in `locale`: `/team` is `/en/team` in English, `/` is `/en` */
export function localizePath(pathname: string, locale: Locale): string {
  if (locale === DEFAULT_LOCALE) return pathname
  return pathname === "/" ? `/${locale}` : `/${locale}${pathname}`
}
