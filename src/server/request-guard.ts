import { definePlugin } from "nitro"
import { localizePath, splitLocalePath } from "@/i18n/config"
import { isWellFormedPathname, NOT_FOUND_PATH } from "@/utils/request-path"

/**
 * Runs before the site's code, on every request.
 *
 * - A path that is not well formed gets the 404 page. The server library otherwise fails while decoding an invalid one
 *   (`/%E0%A4%A`) and never answers the request.
 * - A page is served to whoever asks for it, whatever `Accept` says: link previews and scripts often ask for
 *   `application/json` or nothing in particular, and the router would refuse them with a 406.
 */
export default definePlugin((nitroApp) => {
  const handle = nitroApp.fetch
  nitroApp.fetch = (request) => {
    const url = new URL(request.url)
    if (!isWellFormedPathname(url.pathname)) {
      const { locale } = splitLocalePath(url.pathname)
      url.pathname = localizePath(NOT_FOUND_PATH, locale)
      url.search = ""
      request = new Request(url, request)
    }
    const accept = request.headers.get("accept")
    if (
      request.method === "GET" &&
      accept &&
      !/\*\/\*|text\/html/.test(accept) &&
      !url.pathname.startsWith("/_serverFn/")
    )
      request.headers.set("accept", `text/html, ${accept}`)
    return handle(request)
  }
})
