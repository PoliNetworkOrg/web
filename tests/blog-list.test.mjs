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
  OAUTH_WEBSITE_CLIENT_ID: "list-test",
  OAUTH_WEBSITE_PRIVATE_JWK: JSON.stringify({ ...privateKey.export({ format: "jwk" }), alg: "EdDSA", kid: "test" }),
})
// The client keeps the `fetch` it finds when it is created: this one lets every test answer in its own way
let answer = () => assert.fail("no backend in this test")
globalThis.fetch = (input, init) => answer(new Request(input, init))
const { getBlogPage, getRelatedArticles, listArticles } = await import("../src/queries/posts.server.ts")
const { hasPublishedPosts } = await import("../src/queries/blog-presence.server.ts")
const { blogPath } = await import("../src/lib/articles.ts")

const EVENTS = { slug: "eventi", nameIt: "Eventi", nameEn: "Events" }
const GUIDES = { slug: "guide", nameIt: "Guide", nameEn: "Guides" }
const LIFE = { slug: "vita", nameIt: "Ateneo", nameEn: "Uni life" }

function post(slug, day, tags = []) {
  return {
    slug,
    titleIt: `Titolo ${slug}`,
    titleEn: `Title ${slug}`,
    summaryIt: "Riassunto",
    summaryEn: "Summary",
    cover: null,
    tags,
    authorName: "Ada Esempio",
    publishedAt: `2026-11-${day}T10:00:00.000Z`,
    updatedAt: `2026-11-${day}T10:00:00.000Z`,
    readingMinutesIt: 2,
    readingMinutesEn: 1,
  }
}

/** Lists `posts` the way the backend does: nothing for a tag it doesn't know */
function lists(posts, asked = []) {
  return (input) => {
    asked.push(input)
    const found = posts.filter((p) => !input.tag || p.tags.some((tag) => tag.slug === input.tag))
    return { items: found.slice((input.page - 1) * input.limit, input.page * input.limit), total: found.length }
  }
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
  const query = (resolver) => rpc.procedure.input((input) => input).query(({ input }) => resolver(input))
  const router = rpc.router({
    web: rpc.router({
      posts: rpc.router({
        list: query(procedures.list ?? (() => assert.fail("list not expected"))),
        tags: rpc.router({ published: query(procedures.tags ?? (() => [])) }),
      }),
    }),
  })
  const calls = []
  answer = async (req) => {
    if (new URL(req.url).hostname === "idp.example.test") {
      return Response.json({ access_token: "list-test", expires_in: 300 })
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

const slugs = (articles) => articles.map((article) => article.slug)

test("the addresses of the list keep only what isn't the default", () => {
  assert.equal(blogPath(), "/blog")
  assert.equal(blogPath({ page: 1 }), "/blog")
  assert.equal(blogPath({ page: 2 }), "/blog?page=2")
  assert.equal(blogPath({ tag: "eventi" }), "/blog?tag=eventi")
  assert.equal(blogPath({ tag: "eventi", page: 3 }), "/blog?tag=eventi&page=3")
})

test("cards are in the reader's language", async (t) => {
  backend(t, { list: lists([post("uno", 20, [EVENTS])]) })
  const [card] = (await listArticles("en")).items
  assert.equal(card.title, "Title uno")
  assert.equal(card.summary, "Summary")
  assert.equal(card.readingMinutes, 1)
  assert.deepEqual(card.tags, [{ slug: "eventi", name: "Events" }])
  assert.equal(card.publishedAt, "2026-11-20T10:00:00.000Z")
})

test("a page of the blog is filtered by a tag that exists, and by nothing otherwise", async (t) => {
  const posts = [post("uno", 20, [EVENTS]), post("due", 19, [LIFE])]
  const asked = []
  backend(t, { list: lists(posts, asked), tags: () => [EVENTS, LIFE] })

  const filtered = await getBlogPage("it", { tag: "eventi", page: 1 })
  assert.equal(filtered.tag, "eventi")
  assert.deepEqual(slugs(filtered.items), ["uno"])
  assert.deepEqual(
    filtered.tags.map((tag) => tag.name),
    ["Ateneo", "Eventi"]
  )

  const unknown = await getBlogPage("it", { tag: "non-esiste", page: 1 })
  assert.equal(unknown.tag, null)
  assert.deepEqual(slugs(unknown.items), ["uno", "due"])
  assert.equal(asked.at(-1).tag, undefined)

  const past = await getBlogPage("it", { page: 2 })
  assert.deepEqual([past.items.length, past.total], [0, 2])
})

test("without a tag to look up, the list doesn't wait for the tags", { timeout: 5000 }, async (t) => {
  const listed = Promise.withResolvers()
  backend(t, {
    tags: async () => {
      await listed.promise
      return [EVENTS]
    },
    list: (input) => {
      listed.resolve()
      return lists([post("uno", 20, [EVENTS])])(input)
    },
  })
  const result = await getBlogPage("it", { page: 1 })
  assert.deepEqual(slugs(result.items), ["uno"])
  assert.deepEqual(result.tags, [{ slug: "eventi", name: "Eventi" }])
})

test("a backend that fails is not an empty blog", async (t) => {
  const down = () => {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" })
  }
  const { logged } = backend(t, { list: down, tags: down })
  assert.deepEqual(await getBlogPage("it", { page: 1 }), { unavailable: true })
  assert.deepEqual(await getRelatedArticles({ slug: "uno", tags: [EVENTS] }, "it"), [])
  assert.ok(logged.includes("INTERNAL_SERVER_ERROR"))
})

test("the other articles share a tag first, then are the newest, never the one being read", async (t) => {
  const posts = [
    post("recente", 25),
    post("letto", 24, [EVENTS, GUIDES]),
    post("altro", 23),
    post("eventi-vecchio", 10, [EVENTS]),
    post("guida", 12, [GUIDES, EVENTS]),
  ]
  backend(t, { list: lists(posts) })
  const related = await getRelatedArticles(posts[1], "it")
  assert.deepEqual(slugs(related), ["guida", "eventi-vecchio", "recente"])
})

test("a list that fails doesn't take the other related articles away", async (t) => {
  const list = lists([post("recente", 25), post("letto", 24, [EVENTS, GUIDES]), post("guida", 12, [GUIDES])])
  const { logged } = backend(t, {
    list: (input) => {
      if (input.tag === EVENTS.slug) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" })
      return list(input)
    },
  })
  const related = await getRelatedArticles({ slug: "letto", tags: [EVENTS, GUIDES] }, "it")
  assert.deepEqual(slugs(related), ["guida", "recente"])
  assert.ok(logged.includes("INTERNAL_SERVER_ERROR"))
})

test("the navigation's answer is kept, refreshed in the background and never waited for long", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"], now: Date.parse("2026-12-01T00:00:00Z") })
  let release
  let reply = () => new Promise((resolve) => (release = resolve))
  const { calls } = backend(t, { list: () => reply() })
  const until = async (condition) => {
    for (let turn = 0; turn < 1000 && !condition(); turn++) await new Promise(setImmediate)
    assert.ok(condition())
  }

  // The first answer is slow: the page goes on without the blog
  const first = hasPublishedPosts()
  await until(() => release)
  t.mock.timers.tick(500)
  assert.equal(await first, false)
  assert.equal(await hasPublishedPosts(), false)

  // It counts when it arrives, and is not asked again while fresh
  release({ items: [], total: 1 })
  for (let turn = 0; turn < 1000 && !(await hasPublishedPosts()); turn++) await new Promise(setImmediate)
  assert.equal(await hasPublishedPosts(), true)
  assert.equal(calls.length, 1)

  // Old, and the backend is down: the last answer stands
  reply = () => {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" })
  }
  t.mock.timers.tick(60_000)
  assert.equal(await hasPublishedPosts(), true)
  await until(() => calls.length === 2)
  for (let turn = 0; turn < 100; turn++) await new Promise(setImmediate)
  assert.equal(await hasPublishedPosts(), true)

  // The last post is withdrawn
  reply = () => ({ items: [], total: 0 })
  t.mock.timers.tick(60_000)
  assert.equal(await hasPublishedPosts(), true)
  for (let turn = 0; turn < 1000 && (await hasPublishedPosts()); turn++) await new Promise(setImmediate)
  assert.equal(await hasPublishedPosts(), false)
  assert.equal(calls.length, 3)

  // Nobody came for a while: the page waits for the new answer
  reply = () => ({ items: [], total: 1 })
  t.mock.timers.tick(10 * 60_000)
  assert.equal(await hasPublishedPosts(), true)
  assert.equal(calls.length, 4)

  // It is slow: the page goes on with the last one, and the next pages don't wait
  release = undefined
  reply = () => new Promise((resolve) => (release = resolve))
  t.mock.timers.tick(10 * 60_000)
  const late = hasPublishedPosts()
  await until(() => release)
  t.mock.timers.tick(500)
  assert.equal(await late, true)
  assert.equal(await hasPublishedPosts(), true)
  assert.equal(calls.length, 5)
  release({ items: [], total: 0 })
  for (let turn = 0; turn < 1000 && (await hasPublishedPosts()); turn++) await new Promise(setImmediate)
  assert.equal(await hasPublishedPosts(), false)
})
