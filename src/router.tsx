import { createRouter } from "@tanstack/react-router"
import { NotFound } from "@/components/not-found"
import { DEFAULT_LOCALE, localizePath, splitLocalePath } from "@/i18n/config"
import { routeTree } from "./routeTree.gen"

export function getRouter() {
  const router = createRouter({
    routeTree,
    // Start loading a page when the pointer reaches its link, so it is usually ready by the click
    defaultPreload: "intent",
    scrollRestoration: true,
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
        if (locale === DEFAULT_LOCALE) return undefined
        url.pathname = pathname
        return url
      },
      output: ({ url }) => {
        const { locale } = splitLocalePath(new URL(router.latestLocation.publicHref, url).pathname)
        if (locale === DEFAULT_LOCALE) return undefined
        url.pathname = localizePath(url.pathname, locale)
        return url
      },
    },
  })
  return router
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
