import assert from "node:assert/strict"
import { generateKeyPairSync } from "node:crypto"
import { readFileSync } from "node:fs"
import { registerHooks, stripTypeScriptTypes } from "node:module"
import test from "node:test"
import { initTRPC, TRPCError } from "@trpc/server"
import { fetchRequestHandler } from "@trpc/server/adapters/fetch"
import SuperJSON from "superjson"

registerHooks({
  resolve(specifier, context, nextResolve) {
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

const { privateKey } = generateKeyPairSync("ed25519")
Object.assign(process.env, {
  BACKEND_URL: "https://backend.example.test",
  SITE_URL: "https://site.example.test",
  IDP_PUBLIC_URL: "https://idp.example.test",
  IDP_INTERNAL_URL: "https://idp.example.test",
  OAUTH_BACKEND_RESOURCE_URI: "https://backend.example.test",
  OAUTH_WEBSITE_CLIENT_ID: "articles-test",
  OAUTH_WEBSITE_PRIVATE_JWK: JSON.stringify({ ...privateKey.export({ format: "jwk" }), alg: "EdDSA", kid: "test" }),
})
// The client keeps the `fetch` it finds when it is created: this one lets every test answer in its own way
let answer = () => assert.fail("no backend in this test")
globalThis.fetch = (input, init) => answer(new Request(input, init))
const { getArticle, getArticlePreview } = await import("../src/queries/posts.server.ts")

const POST = {
  slug: "nuovo",
  titleIt: "Titolo",
  titleEn: "Title",
  summaryIt: "Riassunto",
  summaryEn: "Summary",
  bodyIt: "Testo",
  bodyEn: "Text",
  images: [],
  cover: null,
  tags: [{ slug: "eventi", nameIt: "Eventi", nameEn: "Events" }],
  authorName: "Ada Esempio",
  publishedAt: "2026-11-20T10:00:00.000Z",
  updatedAt: "2026-11-20T10:00:00.000Z",
  readingMinutesIt: 2,
  readingMinutesEn: 1,
  shortUrlIt: null,
  shortUrlEn: null,
}

/** Answers with `procedures`; returns the backend's addresses that were called and what was logged */
function backend(t, procedures) {
  const rpc = initTRPC.create({
    transformer: SuperJSON,
    errorFormatter: ({ shape, error }) => ({
      ...shape,
      data: { ...shape.data, ...(error.cause?.reason && { reason: error.cause.reason }) },
    }),
  })
  const router = rpc.router(
    Object.fromEntries(
      Object.entries(procedures).map(([name, resolver]) => [
        name,
        rpc.procedure.input((input) => input).query(({ input }) => resolver(input)),
      ])
    )
  )
  const calls = []
  answer = async (req) => {
    if (new URL(req.url).hostname === "idp.example.test") {
      return Response.json({ access_token: "articles-test", expires_in: 300 })
    }
    calls.push(req.url)
    return fetchRequestHandler({ endpoint: "/api/trpc", router, req })
  }
  const logged = []
  for (const method of ["error", "warn", "log", "info"]) {
    t.mock.method(console, method, (...values) => logged.push(...values))
  }
  return { calls, logged }
}

const notFound = () => {
  throw new TRPCError({ code: "NOT_FOUND", cause: Object.assign(new Error("missing"), { reason: "POST_NOT_FOUND" }) })
}

test("an article is in the language asked for, at its current address", async (t) => {
  backend(t, { "web.posts.get": () => POST })
  const { article } = await getArticle("vecchio", "en")
  assert.equal(article.slug, "nuovo")
  assert.equal(article.title, "Title")
  assert.equal(article.summary, "Summary")
  assert.deepEqual(article.tags, [{ slug: "eventi", name: "Events" }])
  assert.equal(article.readingMinutes, 1)
  assert.deepEqual(article.body.blocks, [{ type: "paragraph", children: [{ type: "text", value: "Text" }] }])
  assert.equal((await getArticle("nuovo", "it")).article.title, "Titolo")
})

test("an article has the short link of its language, when there is one", async (t) => {
  let links = { shortUrlIt: "https://short.example.test/b/it", shortUrlEn: "https://short.example.test/b/en" }
  backend(t, { "web.posts.get": () => ({ ...POST, ...links }) })
  assert.equal((await getArticle("nuovo", "it")).article.shortUrl, links.shortUrlIt)
  assert.equal((await getArticle("nuovo", "en")).article.shortUrl, links.shortUrlEn)
  links = { shortUrlIt: null, shortUrlEn: null }
  assert.equal((await getArticle("nuovo", "en")).article.shortUrl, null)
})

test("an article has a last update only after it was published", async (t) => {
  let updatedAt = POST.publishedAt
  backend(t, { "web.posts.get": () => ({ ...POST, updatedAt }) })
  assert.equal((await getArticle("nuovo", "it")).article.updatedAt, null)
  updatedAt = "2026-12-02T10:00:00.000Z"
  assert.equal((await getArticle("nuovo", "it")).article.updatedAt, updatedAt)
})

test("a slug no post can have is missing without asking the backend", async (t) => {
  const { calls } = backend(t, { "web.posts.get": () => POST })
  for (const slug of ["anteprima", "Maiuscole", "a--b", "a/b", "", "a".repeat(101)]) {
    assert.deepEqual(await getArticle(slug, "it"), { article: null, unavailable: false }, slug)
  }
  assert.deepEqual(calls, [])
})

test("only a post the backend says is missing is missing", async (t) => {
  const { logged } = backend(t, { "web.posts.get": notFound, "web.posts.preview": notFound })
  assert.deepEqual(await getArticle("ignoto", "it"), { article: null, unavailable: false })
  assert.deepEqual(await getArticlePreview("scaduto", "it"), { article: null, unavailable: false })
  assert.deepEqual(logged, [])
})

test("a backend without the blog, or in trouble, is unavailable", async (t) => {
  const { logged } = backend(t, {
    "web.posts.preview": () => {
      throw new Error("database down")
    },
  })
  // No such procedure: NOT_FOUND, but not of the post
  assert.deepEqual(await getArticle("ignoto", "it"), { article: null, unavailable: true })
  assert.deepEqual(await getArticlePreview("token", "it"), { article: null, unavailable: true })
  assert.deepEqual(logged, [
    "Failed to fetch a post:",
    "NOT_FOUND",
    "Failed to fetch a post:",
    "INTERNAL_SERVER_ERROR",
  ])
})

test("the token of a preview is never logged", async (t) => {
  const { calls, logged } = backend(t, {})
  await getArticlePreview("token-segreto", "it")
  assert.equal(calls.length, 1)
  assert.equal(logged.length > 0, true)
  for (const value of logged) assert.equal(typeof value, "string")
  assert.equal(logged.join(" ").includes("token-segreto"), false)
})

test("a preview shows what the draft lacks, without borrowing the other language", async (t) => {
  const { bodyIt, images, cover, tags, slug, titleIt, summaryIt } = POST
  backend(t, {
    "web.posts.preview": () => ({
      ...{ slug, titleIt, summaryIt, bodyIt, images, cover, tags },
      titleEn: "",
      summaryEn: "",
      bodyEn: "",
      authorName: null,
      publishedAt: null,
      updatedAt: "2026-12-02T10:00:00.000Z",
      readingMinutesIt: 1,
      readingMinutesEn: 1,
      missing: ["titleEn"],
      missingAlts: [],
    }),
  })
  const { article, missing } = await getArticlePreview("token", "en")
  assert.equal(article.title, "")
  assert.deepEqual(article.body, { blocks: [], notes: [] })
  assert.equal(article.updatedAt, null)
  assert.deepEqual(missing, { missing: ["titleEn"], missingAlts: [] })
})
