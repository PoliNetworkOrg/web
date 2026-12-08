import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { registerHooks, stripTypeScriptTypes } from "node:module"
import test from "node:test"

// Exercise the real query and sitemap without contacting the IdP or the backend.
const backend = "data:text/javascript," + encodeURIComponent(
  "export const trpc = { web: { projects: {" +
    " getAllProjects: { query: (...args) => globalThis.projectsQuery(...args) }," +
    " getProject: { query: (input) => globalThis.projectQuery(input) } }," +
    " documents: { getCatalog: { query: () => globalThis.documentsQuery() } } }," +
    " groups: { search: { getAll: { query: () => globalThis.groupsQuery() } } } }"
)
const site = "data:text/javascript," + encodeURIComponent('export const SITE_URL = new URL("https://polinetwork.org")')
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "@/lib/backend.server") return { url: backend, shortCircuit: true }
    if (specifier === "@/lib/site.server") return { url: site, shortCircuit: true }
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

const { projectKey, projectPath } = await import("../src/lib/projects.ts")
const { getProject } = await import("../src/queries/projects.server.ts")
const { Route: sitemap } = await import("../src/routes/sitemap[.]xml.ts")

// Until a test says otherwise, the backend has no groups and no documents
globalThis.groupsQuery = async () => []
globalThis.documentsQuery = async () => []

const projects = [
  { id: 17, slug: "webeepsync", title: "WeBeepSync", category: "deprecated", resources: [] },
  { id: 3, slug: "polimi-webex-enhancer", title: "PoliMi Webex Enhancer", category: "general", resources: [] },
]

test("an old address by id is told apart from a slug, and anything else names no project", () => {
  assert.deepEqual(projectKey("17"), { id: 17 })
  assert.deepEqual(projectKey("017"), { id: 17 })
  assert.deepEqual(projectKey("webeepsync"), { slug: "webeepsync" })
  assert.deepEqual(projectKey("polimi-webex-enhancer"), { slug: "polimi-webex-enhancer" })
  // A letter makes it a slug, never a number written another way
  assert.deepEqual(projectKey("2fa"), { slug: "2fa" })
  assert.deepEqual(projectKey("1e3"), { slug: "1e3" })
  assert.deepEqual(projectKey("a".repeat(100)), { slug: "a".repeat(100) })
  for (const param of ["", "+17", " 17", "-1", "1.5", "99999999999999999999", "WeBeepSync", "webeep_sync",
    "-webeepsync", "webeepsync-", "webeep--sync", "webeep sync", "a".repeat(101)]) {
    assert.equal(projectKey(param), null, JSON.stringify(param))
  }
  assert.equal(projectPath(projects[0]), "/progetti/webeepsync")
})

test("a project is read by id or by slug, from the list when it can't be read on its own", async (t) => {
  globalThis.projectsQuery = async () => projects
  globalThis.projectQuery = async (key) =>
    projects.find((project) => ("id" in key ? project.id === key.id : project.slug === key.slug)) ?? null
  assert.equal((await getProject({ slug: "webeepsync" }))?.id, 17)
  assert.equal((await getProject({ id: 3 }))?.slug, "polimi-webex-enhancer")
  assert.equal(await getProject({ slug: "unknown" }), null)

  t.mock.method(console, "error", () => {})
  globalThis.projectQuery = async () => { throw new Error("no getProject") }
  assert.equal((await getProject({ slug: "polimi-webex-enhancer" }))?.id, 3)
  assert.equal((await getProject({ id: 17 }))?.slug, "webeepsync")
  assert.equal(await getProject({ id: 4 }), null)
  assert.equal(await getProject({ slug: "unknown" }), null)
})

test("the sitemap lists every project's page in each language, and still answers with the backend down", async (t) => {
  const GET = sitemap.options.server.handlers.GET
  globalThis.projectsQuery = async () => projects
  const xml = await (await GET()).text()
  for (const loc of ["/progetti", "/progetti/webeepsync", "/en/progetti/webeepsync", "/progetti/polimi-webex-enhancer"]) {
    assert.ok(xml.includes(`<loc>https://polinetwork.org${loc}</loc>`), loc)
  }
  assert.ok(xml.includes('<xhtml:link rel="alternate" hreflang="en" href="https://polinetwork.org/en/progetti/webeepsync"/>'))

  t.mock.method(console, "error", () => {})
  globalThis.projectsQuery = async () => { throw new Error("offline") }
  const response = await GET()
  assert.equal(response.status, 200)
  const offline = await response.text()
  assert.ok(offline.includes("<loc>https://polinetwork.org/progetti</loc>"))
  assert.ok(!offline.includes("webeepsync"))
})

test("a stalled projects query times out and the sitemap still lists static pages", async (t) => {
  t.mock.method(console, "error", () => {})
  t.mock.timers.enable({ apis: ["setTimeout"] })
  let signal
  globalThis.projectsQuery = (_input, options) => {
    signal = options.signal
    // Model a stalled operation that does not react to cancellation, such as token acquisition.
    return new Promise(() => {})
  }
  const pending = sitemap.options.server.handlers.GET()
  let settled = false
  pending.then(() => { settled = true })
  t.mock.timers.tick(14_999)
  await Promise.resolve()
  assert.equal(settled, false)
  assert.equal(signal.aborted, false)
  t.mock.timers.tick(1)
  const response = await pending
  assert.equal(signal.aborted, true)
  assert.equal(response.status, 200)
  const xml = await response.text()
  assert.ok(xml.includes("<loc>https://polinetwork.org/progetti</loc>"))
  assert.ok(xml.includes("<loc>https://polinetwork.org/en/progetti</loc>"))
  assert.ok(!xml.includes("webeepsync"))
})

test("a completed projects query clears its deadline", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] })
  let signal
  globalThis.projectsQuery = async (_input, options) => {
    signal = options.signal
    return projects
  }
  await sitemap.options.server.handlers.GET()
  t.mock.timers.tick(15_000)
  assert.equal(signal.aborted, false)
})

test("the sitemap lists each course with groups and each listed document, in each language", async () => {
  globalThis.projectsQuery = async () => projects
  globalThis.groupsQuery = async () => [
    { labels: ["didattica.ingegneria-industriale-informazione.triennale.ingegneria-informatica", "ita"], link: "x" },
    { labels: ["didattica.auic.ciclo-unico.architettura"], link: "x" },
    // Hidden or without a link: not on the site, so not in the sitemap
    { labels: ["didattica.design.triennale.design-della-moda"], link: "x", hide: true },
    { labels: ["didattica.design.magistrale.interior-design"], link: null },
  ]
  globalThis.documentsQuery = async () => [
    {
      slug: "statuto",
      title: "Statuto",
      description: "",
      documents: [{ slug: "statuto", title: "Statuto", description: null, latest: { file: "x", version: "1", date: "2026-01-01" } }],
    },
  ]
  try {
    const xml = await (await sitemap.options.server.handlers.GET()).text()
    for (const loc of [
      "/documenti",
      "/gruppi/didattica/design",
      "/gruppi/didattica/auic/ciclo-unico",
      "/gruppi/didattica/ingegneria-industriale-informazione/triennale/ingegneria-informatica",
      "/en/gruppi/didattica/ingegneria-industriale-informazione/triennale/ingegneria-informatica",
      "/gruppi/didattica/auic/ciclo-unico/architettura",
      "/documenti/view/statuto",
      "/en/documenti/view/statuto",
    ]) {
      assert.ok(xml.includes(`<loc>https://polinetwork.org${loc}</loc>`), loc)
    }
    assert.ok(!xml.includes("design-della-moda"))
    assert.ok(!xml.includes("interior-design"))
    // A school without a single-cycle degree has no such page
    assert.ok(!xml.includes("/gruppi/didattica/design/ciclo-unico"))
  } finally {
    globalThis.groupsQuery = async () => []
    globalThis.documentsQuery = async () => []
  }
})

test("a stalled groups query times out and the sitemap still lists the other sections", async (t) => {
  t.mock.method(console, "error", () => {})
  t.mock.timers.enable({ apis: ["setTimeout"] })
  globalThis.projectsQuery = async () => projects
  globalThis.groupsQuery = () => new Promise(() => {})
  try {
    const pending = sitemap.options.server.handlers.GET()
    let settled = false
    pending.then(() => { settled = true })
    // Let the other sections settle before the clock moves
    for (let i = 0; i < 10; i++) await Promise.resolve()
    t.mock.timers.tick(14_999)
    await Promise.resolve()
    assert.equal(settled, false)
    t.mock.timers.tick(1)
    const response = await pending
    assert.equal(response.status, 200)
    const xml = await response.text()
    assert.ok(xml.includes("<loc>https://polinetwork.org/progetti/webeepsync</loc>"))
    assert.ok(xml.includes("<loc>https://polinetwork.org/gruppi/didattica/design</loc>"))
  } finally {
    globalThis.groupsQuery = async () => []
  }
})
