import { createRouter } from "@tanstack/react-router"
import { NotFound } from "@/components/not-found"
import { DEFAULT_LOCALE, localizePath, splitLocalePath } from "@/i18n/config"
import { markDirection, pageTransition, pressThroughTransitions } from "@/utils/page-transition"
import { isWellFormedPathname, NOT_FOUND_PATH } from "@/utils/request-path"
import { routeTree } from "./routeTree.gen"

export function getRouter() {
  const router = createRouter({
    routeTree,
    // Start loading a page when the pointer reaches its link, so it is usually ready by the click
    defaultPreload: "intent",
    // Keep recently visited and preloaded routes warm in memory so mobile navigation and back/forward are instant;
    // routes that must always refetch (e.g. draft previews) override with `staleTime: 0`.
    defaultStaleTime: 30_000,
    defaultPreloadStaleTime: 60_000,
    scrollRestoration: true,
    // Only where the change can be told what kind it is: the others would also play it when just a filter changes
    defaultViewTransition:
      typeof window !== "undefined" && CSS.supports("selector(:active-view-transition-type(a))")
        ? pageTransition
        : false,
    // A missing page is always the same full-page 404, wherever in the tree it was found missing
    notFoundMode: "root",
    defaultNotFoundComponent: NotFound,
    trailingSlash: "never",
    // /TEAM is not /team: a URL in another case is a missing page, as it always was
    caseSensitive: true,
    // The routes don't know about languages: `/en/team` is matched as `/team`, and while an English page is shown
    // every link the router builds gets the `/en` back. Changing language loads the other page in full (see
    // `LanguageSwitch`), so the language of the page on screen is the language of every link.
    rewrite: {
      input: ({ url }) => {
        const { locale, pathname } = splitLocalePath(url.pathname)
        // Match the request guard so hydration keeps rendering the same 404.
        if (!isWellFormedPathname(pathname)) {
          url.pathname = NOT_FOUND_PATH
          url.search = ""
          url.hash = ""
          return url
        }
        if (locale === DEFAULT_LOCALE) return undefined
        url.pathname = pathname
        return url
      },
      output: ({ url }) => {
        const current = new URL(router.latestLocation.publicHref, url)
        // Keep the address that produced the 404 when the router canonicalizes it on startup.
        if (url.pathname === NOT_FOUND_PATH && !isWellFormedPathname(current.pathname)) return current
        const { locale } = splitLocalePath(current.pathname)
        if (locale === DEFAULT_LOCALE) return undefined
        url.pathname = localizePath(url.pathname, locale)
        return url
      },
    },
  })
  if (typeof document !== "undefined") {
    router.subscribe("onBeforeLoad", markDirection)
    pressThroughTransitions()
  }
  return router
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
