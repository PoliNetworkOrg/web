import { useHydrated, useLocation } from "@tanstack/react-router"
import type { MouseEvent } from "react"
import { type Locale, localizePath } from "@/i18n/config"
import { savePreferredLocale } from "@/i18n/preference"
import { NOT_FOUND_PATH } from "@/utils/request-path"

/** Keep server-rendered links independent of the query string so that HTML can be shared by pathname. */
export function useLanguageHref(locale: Locale): string {
  const { pathname, searchStr } = useLocation()
  const hydrated = useHydrated()
  if (pathname === NOT_FOUND_PATH) return localizePath("/", locale)
  return `${localizePath(pathname, locale)}${hydrated ? searchStr : ""}`
}

/**
 * Clicking a link to the other language: the choice is remembered and the page loads in full, in that language. The
 * `#hash` is added only now, since the server never sees it and the link must render the same on both sides.
 */
export function followLanguageLink(event: MouseEvent<HTMLAnchorElement>, locale: Locale) {
  savePreferredLocale(locale)
  event.currentTarget.hash = window.location.hash
}
