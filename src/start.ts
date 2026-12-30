import { createHash } from "node:crypto"
import { Readable } from "node:stream"
import { constants, createGzip, gzipSync } from "node:zlib"
import { createMiddleware, createStart } from "@tanstack/react-start"
import { DEFAULT_LOCALE, localizePath, splitLocalePath } from "@/i18n/config"
import { STATIC_PAGE_HEADERS } from "@/lib/seo"
import { hasPublishedPosts } from "@/queries/blog-presence.server"

// The old site's addresses (shared links, bookmarks, search results) go to the pages that replaced them
const RENAMED: Record<string, string> = {
  // The pages were renamed in Italian
  about: "struttura",
  associations: "associazioni",
  contact: "contatti",
  documents: "documenti",
  faqs: "faq",
  groups: "gruppi",
  guides: "guide",
  join: "unisciti",
  materials: "materiali",
  projects: "progetti",
  // The old site's short address for the rankings, now presented by their project's page
  graduatorie: "progetti/graduatorie-polimi",
}

const LEGACY_PAGES: Record<string, string> = {
  "/progetti/thetolproject": "/progetti/the-tol-project",
  "/extra/house": "/gruppi/extra",
}

const DEGREE_PROGRAMMES = {
  it: "https://www.polimi.it/formazione/corsi-di-laurea-magistrale",
  en: "https://www.polimi.it/en/education/laurea-magistrale-programmes",
}

function permanentRedirect(location: string) {
  // `Refresh` and the body are for clients that don't follow a 308
  return new Response(location, { status: 308, headers: { Location: location, Refresh: `0;url=${location}` } })
}

function methodNotAllowed() {
  return new Response("Method Not Allowed", { status: 405, headers: { Allow: "GET, HEAD" } })
}

/**
 * One URL per page. `/team/` and `//team` are `/team`, and a page's old English name is its Italian one, with whatever
 * follows it (`/projects/poliauth?x=1` is `/progetti/poliauth?x=1`, `/en/projects` is `/en/progetti`): each answers with a permanent
 * redirect, so links and search engines settle on a single address. Italian pages have no prefix: the old site's
 * `/it/…` is the page without it.
 */
const canonicalPath = createMiddleware().server(({ request, next }) => {
  const url = new URL(request.url)
  const all = url.pathname.split("/").filter(Boolean)
  if (all[0] === DEFAULT_LOCALE) all.shift()
  const { locale, pathname } = splitLocalePath(`/${all.join("/")}`)
  const segments = pathname.split("/").filter(Boolean)
  const renamed = RENAMED[segments[0]?.toLowerCase() ?? ""]
  if (renamed) segments[0] = renamed
  const normalized = `/${segments.join("/")}`
  if (normalized.toLowerCase() === "/guide/info/corsilm.html") {
    // The destination is on another site. Only redirect reads and keep the query on this origin.
    if (request.method !== "GET" && request.method !== "HEAD") return methodNotAllowed()
    return permanentRedirect(DEGREE_PROGRAMMES[locale])
  }
  const path = localizePath(LEGACY_PAGES[normalized] ?? normalized, locale)
  if (path === url.pathname) return next()
  return permanentRedirect(`${path}${url.search}`)
})

/**
 * Pages are read with GET. The only requests that send something are the calls to server functions and the
 * problem report form posted without JavaScript; any other method is refused instead of being answered with a page.
 */
const pageMethods = createMiddleware().server(({ request, pathname, next }) => {
  if (request.method === "GET" || request.method === "HEAD") return next()
  if (
    request.method === "POST" &&
    (pathname.startsWith("/_serverFn/") || splitLocalePath(pathname).pathname === "/segnala-problema")
  )
    return next()
  return methodNotAllowed()
})

const COMPRESSIBLE = /^(text\/html|application\/(json|x-ndjson|rss\+xml)|text\/x-)/

/**
 * Compresses what the server renders: pages, and the data for navigations between them. The files in
 * `.output/public` are compressed once at build time instead. Each chunk is flushed as it is written, so a page that
 * streams still reaches the browser piece by piece.
 */
function compressed(request: Request, response: Response) {
  if (
    !response.body ||
    request.method === "HEAD" ||
    response.headers.has("Content-Encoding") ||
    !COMPRESSIBLE.test(response.headers.get("Content-Type") ?? "") ||
    !acceptsGzip(request)
  )
    return response

  const headers = new Headers(response.headers)
  headers.set("Content-Encoding", "gzip")
  headers.append("Vary", "Accept-Encoding")
  headers.delete("Content-Length")
  const gzip = Readable.fromWeb(response.body as import("node:stream/web").ReadableStream).pipe(
    createGzip({ flush: constants.Z_SYNC_FLUSH })
  )
  return new Response(Readable.toWeb(gzip) as ReadableStream, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

/** `gzip;q=0` refuses it */
const acceptsGzip = (request: Request) =>
  (request.headers.get("Accept-Encoding") ?? "").split(",").some((coding) => {
    const [name, ...parameters] = coding.split(";").map((part) => part.trim().toLowerCase())
    return name === "gzip" && !parameters.some((parameter) => /^q=0(\.0*)?$/.test(parameter))
  })

type StaticPage = {
  html: Uint8Array<ArrayBuffer>
  gzip: Uint8Array<ArrayBuffer>
  etag: string
  headers: Headers
  /** Whether its navigation shows the blog: the one thing in it that changes without a deploy */
  blog: boolean
}

/**
 * The pages that are the same for everyone until the next deploy (see `STATIC_PAGE_HEADERS`), by path. Each is
 * rendered once, on its first request, and kept with its `ETag`: later requests cost no rendering, and a browser that
 * already has the page is told so with a 304 instead of receiving it again. It is rendered again when the blog
 * appears in the navigation, or leaves it.
 */
const staticPages = new Map<string, StaticPage>()

function serveStatic(request: Request, page: StaticPage) {
  const headers = new Headers(page.headers)
  headers.set("ETag", page.etag)
  headers.append("Vary", "Accept-Encoding")
  if (request.headers.get("If-None-Match") === page.etag) return new Response(null, { status: 304, headers })
  const gzip = acceptsGzip(request)
  if (gzip) headers.set("Content-Encoding", "gzip")
  const body = gzip ? page.gzip : page.html
  headers.set("Content-Length", String(body.byteLength))
  return new Response(request.method === "HEAD" ? null : body, { headers })
}

const delivery = createMiddleware().server(async ({ request, pathname, next }) => {
  const readOnly = request.method === "GET" || request.method === "HEAD"
  // Asked before the page is rendered, which asks too: a page whose answer changed meanwhile isn't kept
  const blog = readOnly && (await hasPublishedPosts())
  const known = readOnly ? staticPages.get(pathname) : undefined
  if (known && known.blog === blog) return serveStatic(request, known)

  const result = await next()
  const { response } = result
  if (
    readOnly &&
    response.status === 200 &&
    response.body &&
    response.headers.get("Cache-Control") === STATIC_PAGE_HEADERS["Cache-Control"]
  ) {
    const html = new Uint8Array(await response.arrayBuffer())
    const headers = new Headers(response.headers)
    headers.delete("Content-Length")
    const page: StaticPage = {
      html,
      gzip: new Uint8Array(gzipSync(html)),
      etag: `"${createHash("sha1").update(html).digest("base64url")}"`,
      headers,
      blog,
    }
    if (blog === (await hasPublishedPosts())) staticPages.set(pathname, page)
    return { ...result, response: serveStatic(request, page) }
  }
  return { ...result, response: compressed(request, response) }
})

export const startInstance = createStart(() => ({ requestMiddleware: [canonicalPath, pageMethods, delivery] }))
