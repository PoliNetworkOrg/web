import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { registerHooks, stripTypeScriptTypes } from "node:module"
import test from "node:test"

// Exercise the real query and route without contacting the IdP or a database.
const backend = "data:text/javascript," + encodeURIComponent(
  "export const trpc = { web: { documents: {" +
    " getCatalog: { query: () => globalThis.documentCatalogQuery() }," +
    " getDocument: { query: (input) => (globalThis.documentQuery ?? (async () => null))(input) } } } }"
)
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "@/lib/backend.server") return { url: backend, shortCircuit: true }
    if (specifier.startsWith("@/")) {
      return { url: new URL(`../src/${specifier.slice(2)}.ts`, import.meta.url).href, shortCircuit: true }
    }
    return nextResolve(specifier, context)
  },
  load(url, context, nextLoad) {
    if (url.endsWith(".ts")) {
      return { format: "module", source: stripTypeScriptTypes(readFileSync(new URL(url), "utf8")), shortCircuit: true }
    }
    return nextLoad(url, context)
  },
})

const { getDocumentCatalog, findDocument } = await import("../src/queries/documents.server.ts")
const { serveDocumentFile } = await import("../src/queries/document-file.server.ts")
const { getCategoryAnchor, getCategoryHeadingId, getPdfPixelRatio, prefersSideTools, fitsTwoPages } = await import("../src/components/documents/utils.ts")
const category = (slug = "statuto") => [{
  slug: "associazione", title: "Associazione", description: "Documenti ufficiali",
  documents: [{ slug, title: "Statuto caricato", description: null,
    latest: { version: "2.0", date: "2026-11-13", file: "https://files.example/statuto.pdf" } }],
}]

function backendReturns(catalog) {
  globalThis.documentCatalogQuery = async () => catalog
}

function requestFile(slug, query = "") {
  return serveDocumentFile(new Request(`https://example.org/documenti/file/${slug}${query}`), slug)
}

test("only the documents published from admin are listed", async () => {
  backendReturns(category())
  const { categories, backendUnavailable } = await getDocumentCatalog()
  const documents = categories.flatMap((item) => item.documents)
  assert.equal(backendUnavailable, false)
  assert.deepEqual(documents.map((item) => item.title), ["Statuto caricato"])
})

test("with nothing published the catalog is empty, not filled with stand-ins", async () => {
  backendReturns([])
  assert.deepEqual(await getDocumentCatalog(), { categories: [], backendUnavailable: false })
  assert.equal((await requestFile("unknown")).status, 404)
})

test("a backend outage lists nothing and tells a missing document apart from an unreachable one", async (t) => {
  t.mock.method(console, "error", () => {})
  globalThis.documentCatalogQuery = async () => { throw new Error("offline") }
  assert.deepEqual(await getDocumentCatalog(), { categories: [], backendUnavailable: true })
  assert.deepEqual(await findDocument("statuto"), { document: undefined, backendUnavailable: true })
  const response = await requestFile("statuto")
  assert.equal(response.status, 503)
  assert.equal(response.headers.get("retry-after"), "60")
  assert.equal(response.headers.get("cache-control"), "no-store")
})

test("an unlisted document opens from its link, kept out of the catalog and of search engines", async (t) => {
  backendReturns(category())
  const asked = []
  globalThis.documentQuery = async ({ slug }) => {
    asked.push(slug)
    return slug === "informativa-segnalazioni"
      ? {
          slug, title: "Informativa segnalazioni", description: null,
          category: { id: 9, slug: "non-pubblicati", title: "Non pubblicati", listed: false },
          latest: { id: 1, version: "1.0", date: "2026-01-01", file: "https://files.example/informativa.pdf" },
          versions: [],
        }
      : null
  }
  t.after(() => { globalThis.documentQuery = undefined })
  const { categories } = await getDocumentCatalog()
  assert.deepEqual(categories.flatMap((item) => item.documents).map((item) => item.slug), ["statuto"])
  assert.deepEqual(await findDocument("informativa-segnalazioni"), {
    document: {
      slug: "informativa-segnalazioni", title: "Informativa segnalazioni", description: null,
      source: "https://files.example/informativa.pdf", version: "1.0", date: "2026-01-01", unlisted: true,
    },
    backendUnavailable: false,
  })
  // A listed document is found in the catalog, without asking for it again
  assert.equal((await findDocument("statuto")).document?.unlisted, undefined)
  assert.deepEqual(asked, ["informativa-segnalazioni"])
  // Slugs the backend would reject are not sent to it
  assert.deepEqual(await findDocument("Not a slug"), { document: undefined, backendUnavailable: false })
  assert.deepEqual(asked, ["informativa-segnalazioni"])

  t.mock.method(globalThis, "fetch", async () => new Response("%PDF-notice"))
  const unlisted = await requestFile("informativa-segnalazioni")
  assert.equal(unlisted.status, 200)
  assert.equal(unlisted.headers.get("x-robots-tag"), "noindex")
  assert.equal((await requestFile("statuto")).headers.get("x-robots-tag"), null)
})

test("a failed lookup of an unlisted document is an outage, not a missing document", async (t) => {
  backendReturns(category())
  t.mock.method(console, "error", () => {})
  globalThis.documentQuery = async () => { throw new Error("offline") }
  t.after(() => { globalThis.documentQuery = undefined })
  assert.deepEqual(await findDocument("informativa"), { document: undefined, backendUnavailable: true })
  assert.equal((await requestFile("informativa")).status, 503)
})

test("PDFs recheck storage and cannot remain cached after replacement or deletion", async (t) => {
  backendReturns(category())
  let fetchOptions
  t.mock.method(globalThis, "fetch", async (_url, options) => {
    fetchOptions = options
    return new Response("%PDF-latest", { headers: { "content-type": "application/pdf", "etag": '"latest"' } })
  })
  // Version labels may be deleted and reused, so even a matching label is mutable.
  const response = await requestFile("statuto", "?v=2.0")
  assert.equal(response.status, 200)
  assert.equal(response.headers.get("cache-control"), "no-store")
  assert.equal(fetchOptions.cache, "no-store")
  assert.ok(fetchOptions.signal instanceof AbortSignal)
  assert.equal(await response.text(), "%PDF-latest")
})

test("upstream failures produce a retryable, uncached error", async (t) => {
  backendReturns(category())
  t.mock.method(console, "error", () => {})
  t.mock.method(globalThis, "fetch", async () => { throw new Error("timeout") })
  const response = await requestFile("statuto")
  assert.equal(response.status, 502)
  assert.equal(response.headers.get("cache-control"), "no-store")
})

test("the upstream timeout bounds the wait for headers, not the streamed body", async (t) => {
  backendReturns(category())
  t.mock.method(console, "error", () => {})
  t.mock.timers.enable({ apis: ["setTimeout"] })
  let signal
  t.mock.method(globalThis, "fetch", async (_url, options) => {
    signal = options.signal
    return new Response("%PDF-slow", { headers: { "content-type": "application/pdf" } })
  })
  const response = await requestFile("statuto")
  t.mock.timers.tick(60_000)
  assert.equal(signal.aborted, false)
  assert.equal(await response.text(), "%PDF-slow")

  t.mock.method(globalThis, "fetch", (_url, options) => new Promise((_resolve, reject) => {
    options.signal.addEventListener("abort", () => reject(options.signal.reason))
  }))
  const pending = requestFile("statuto")
  await new Promise((resolve) => setImmediate(resolve))
  t.mock.timers.tick(15_000)
  assert.equal((await pending).status, 502)
})

test("a client that disconnects cancels the upstream download", async (t) => {
  backendReturns(category())
  let signal
  t.mock.method(globalThis, "fetch", async (_url, options) => {
    signal = options.signal
    return new Response("%PDF")
  })
  const client = new AbortController()
  await serveDocumentFile(new Request("https://example.org/documenti/file/statuto", { signal: client.signal }), "statuto")
  client.abort()
  assert.equal(signal.aborted, true)
})

test("a category slug cannot collide with another category's heading", () => {
  const slugs = ["privacy", "privacy-title", "titolo-privacy", "categoria-privacy"]
  const ids = slugs.flatMap((slug) => [getCategoryAnchor(slug), getCategoryHeadingId(slug)])
  assert.equal(new Set(ids).size, ids.length)
})

test("canvas resolution respects both dimensions at high zoom on retina displays", () => {
  for (const [width, height] of [[900, 1273], [2700, 3819], [2700, 12000], [12000, 2700]]) {
    const ratio = getPdfPixelRatio(width, height, 3)
    assert.ok(width * ratio <= 4096)
    assert.ok(height * ratio <= 4096)
    assert.ok(ratio > 0 && ratio <= 2)
  }
  assert.equal(getPdfPixelRatio(300, 424, 1), 1)
})

test("the viewer's tools go beside the page when that shows it bigger than a row above it", () => {
  const a4 = { width: 595, height: 842 }
  const landscape = { width: 842, height: 595 }
  // A portrait page on a laptop or a landscape tablet runs out of height first: the column frees it
  assert.equal(prefersSideTools({ width: 1390, height: 850 }, a4), true)
  assert.equal(prefersSideTools({ width: 974, height: 718 }, a4), true)
  // A landscape page there runs out of width first: the row costs it nothing
  assert.equal(prefersSideTools({ width: 974, height: 718 }, landscape), false)
  // A portrait screen, where even a portrait page runs out of width first
  assert.equal(prefersSideTools({ width: 800, height: 1200 }, a4), false)
})

test("two pages side by side are offered only where each stays nearly as big as a page alone", () => {
  const a4 = { width: 595, height: 842 }
  assert.equal(fitsTwoPages({ width: 1390, height: 850 }, a4), true)
  assert.equal(fitsTwoPages({ width: 1870, height: 1030 }, a4), true)
  assert.equal(fitsTwoPages({ width: 800, height: 718 }, a4), false)
  // Landscape pages, already wider than tall, don't pair up on a laptop
  assert.equal(fitsTwoPages({ width: 1390, height: 850 }, { width: 842, height: 595 }), false)
})
