import { useLocation } from "@tanstack/react-router"
import type { MouseEvent } from "react"
import { type Locale, localizePath } from "@/i18n/config"
import { savePreferredLocale } from "@/i18n/preference"

/** The page on screen in `locale`, with the same query (`/gruppi/…?lang=en` → `/en/gruppi/…?lang=en`) */
export function useLanguageHref(locale: Locale): string {
  const { pathname, searchStr } = useLocation()
  return `${localizePath(pathname, locale)}${searchStr}`
}

/**
 * Clicking a link to the other language: the choice is remembered and the page loads in full, in that language. The
 * `#hash` is added only now, since the server never sees it and the link must render the same on both sides.
 */
export function followLanguageLink(event: MouseEvent<HTMLAnchorElement>, locale: Locale) {
  savePreferredLocale(locale)
  if (window.location.hash)
    event.currentTarget.href = `${event.currentTarget.href.split("#")[0]}${window.location.hash}`
}
