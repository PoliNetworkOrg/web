import { definePlugin } from "nitro"
import { localizePath, splitLocalePath } from "@/i18n/config"
import { badRequest, MAX_REQUEST_BODY, payloadTooLarge, readBodyWithin } from "@/server/limit-body"
import { isWellFormedPathname, NOT_FOUND_PATH } from "@/utils/request-path"

/** What the server attaches to a request (srvx's `ServerRequest`); a request made from it does not have it. */
type ServerContext = { runtime?: unknown; waitUntil?: unknown; ip?: string }

function keepServerContext(from: Request & ServerContext, to: Request) {
  Object.assign(to, { runtime: from.runtime, waitUntil: from.waitUntil, ip: from.ip })
}

/**
 * Runs before the site's code, on every request.
 *
 * - A POST may send at most `MAX_REQUEST_BODY` bytes. The body is read here, up to that size, before the framework
 *   parses it: a larger one is answered with a 413 and never held in memory.
 * - A path that is not well formed gets the 404 page. The server library otherwise fails while decoding an invalid one
 *   (`/%E0%A4%A`) and never answers the request.
 * - A page is served to whoever asks for it, whatever `Accept` says: link previews and scripts often ask for
 *   `application/json` or nothing in particular, and the router would refuse them with a 406.
 */
export default definePlugin((nitroApp) => {
  const handle = nitroApp.fetch
  nitroApp.fetch = async (received) => {
    let request = received
    if (request.method === "POST") {
      const read = await readBodyWithin(request, MAX_REQUEST_BODY).catch(() => null)
      if (!read) return badRequest()
      if (read.tooLarge) return payloadTooLarge()
      request = new Request(request.url, {
        method: request.method,
        headers: request.headers,
        body: read.body,
        signal: request.signal,
      })
    }
    const url = new URL(request.url)
    if (!isWellFormedPathname(url.pathname)) {
      const { locale } = splitLocalePath(url.pathname)
      url.pathname = localizePath(NOT_FOUND_PATH, locale)
      url.search = ""
      request = new Request(url, request)
    }
    if (request !== received) keepServerContext(received, request)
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
