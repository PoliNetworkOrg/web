import { DEFAULT_LOCALE, isLocale, LOCALE_COOKIE, LOCALES, type Locale } from "./config"

const YEAR = 60 * 60 * 24 * 365

/**
 * Remembers the language the visitor chose. A functional cookie, read only in the browser to decide whether to suggest
 * the other language: pages are never served differently because of it, so they can still be cached by their URL.
 */
export function savePreferredLocale(locale: Locale) {
  const secure = window.location.protocol === "https:" ? "; Secure" : ""
  // biome-ignore lint/suspicious/noDocumentCookie: the Cookie Store API is still missing from some of the browsers we support
  document.cookie = `${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=${YEAR}; SameSite=Lax${secure}`
}

/** The language the visitor chose last, if they ever did */
export function savedLocale(): Locale | undefined {
  const value = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith(`${LOCALE_COOKIE}=`))
    ?.slice(LOCALE_COOKIE.length + 1)
  return isLocale(value) ? value : undefined
}

/**
 * The site's language closest to the browser's: the first of the visitor's languages the site has. A browser that
 * lists none of them (German, Chinese…) reads the English site more easily than the Italian one.
 */
export function browserLocale(): Locale {
  for (const tag of navigator.languages ?? [navigator.language]) {
    const base = tag.toLowerCase().split("-")[0]
    if (isLocale(base)) return base
  }
  return LOCALES.find((locale) => locale !== DEFAULT_LOCALE) ?? DEFAULT_LOCALE
}
