import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { generateKeyPairSync } from "node:crypto"
import { existsSync, readFileSync } from "node:fs"
import { registerHooks, stripTypeScriptTypes } from "node:module"
import test from "node:test"
import { initTRPC, TRPCError } from "@trpc/server"
import { fetchRequestHandler } from "@trpc/server/adapters/fetch"
import SuperJSON from "superjson"

/** The source file an import without extension means */
const source = (url) => [`${url}.ts`, `${url}/index.ts`].find((candidate) => existsSync(new URL(candidate)))

registerHooks({
  resolve(specifier, context, nextResolve) {
    const url = specifier.startsWith("@/")
      ? new URL(`../src/${specifier.slice(2)}`, import.meta.url).href
      : specifier.startsWith(".") && context.parentURL?.includes("/src/")
        ? new URL(specifier, context.parentURL).href
        : null
    const found = url && source(url)
    return found ? { url: found, shortCircuit: true } : nextResolve(specifier, context)
  },
  load(url, context, nextLoad) {
    if (url.endsWith(".ts")) {
      return { format: "module", source: stripTypeScriptTypes(readFileSync(new URL(url), "utf8")), shortCircuit: true }
    }
    if (url.includes("/src/") && url.endsWith(".json")) {
      return { format: "module", source: `export default ${readFileSync(new URL(url), "utf8")}`, shortCircuit: true }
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
  OAUTH_WEBSITE_CLIENT_ID: "feed-test",
  OAUTH_WEBSITE_PRIVATE_JWK: JSON.stringify({ ...privateKey.export({ format: "jwk" }), alg: "EdDSA", kid: "test" }),
})
// The client keeps the `fetch` it finds when it is created: this one lets every test answer in its own way
let answer = () => assert.fail("no backend in this test")
globalThis.fetch = (input, init) => answer(new Request(input, init))
const { Route: feed } = await import("../src/routes/blog/feed[.]xml.ts")
const { Route: sitemap } = await import("../src/routes/sitemap[.]xml.ts")
const { articleHead } = await import("../src/lib/article-meta.ts")
const { articleSummary } = await import("../src/lib/articles.ts")
const { cdata } = await import("../src/lib/xml.ts")

const IMAGE = {
  id: 1,
  width: 1600,
  height: 900,
  copies: [{ url: "https://img.example.test/1.webp?a=1&b=2", width: 1280, height: 720 }],
  linkPreviewUrl: "https://img.example.test/1.jpg",
}

function post(slug, day, extra = {}) {
  return {
    id: `id-${slug}`,
    slug,
    titleIt: `Titolo ${slug}`,
    titleEn: `Title ${slug}`,
    summaryIt: "Riassunto",
    summaryEn: "Summary",
    cover: null,
    tags: [],
    authorName: "Ada Esempio",
    publishedAt: `2026-11-${day}T10:00:00.000Z`,
    updatedAt: `2026-11-${day}T10:00:00.000Z`,
    readingMinutesIt: 2,
    readingMinutesEn: 1,
    bodyIt: `Testo ${slug}`,
    bodyEn: `Text ${slug}`,
    shortUrlIt: null,
    shortUrlEn: null,
    images: [],
    ...extra,
  }
}

const SPECIAL = post("speciale", 20, {
  titleEn: 'Fish & <chips> "today" ]]> \u0001end',
  summaryEn: "<b>not bold</b> & co",
  authorName: "Ada & Co",
  tags: [{ slug: "vita", nameIt: "Ateneo", nameEn: "Uni <life>" }],
  cover: { image: IMAGE, altIt: "Copertina", altEn: 'A "cover"' },
  images: [IMAGE],
  bodyEn: [
    "See [projects](/progetti) and [a file](/documenti/file/x.pdf), a ]]> b <script>alert(1)</script>",
    '![Picture](image:1 "A <caption>")',
    "```\nif (a < b && c) x = ']]>'\n```",
    "A note.[^1]",
    "[^1]: The note.",
  ].join("\n\n"),
})

// The feed keeps its posts for some minutes: each backend answers an hour after the one before
let now = Date.parse("2026-12-10T10:00:00.000Z")

/** Answers as the backend does; `get` can be made to fail */
function backend(t, posts, { get, list } = {}) {
  now += 3_600_000
  t.mock.method(Date, "now", () => now)
  const rpc = initTRPC.create({
    transformer: SuperJSON,
    errorFormatter: ({ shape, error }) => ({
      ...shape,
      data: { ...shape.data, ...(error.cause?.reason && { reason: error.cause.reason }) },
    }),
  })
  const query = (resolver) => rpc.procedure.input((input) => input).query(({ input }) => resolver(input))
  const listed = ({ id, bodyIt, bodyEn, images, shortUrlIt, shortUrlEn, ...summary }) => summary
  const router = rpc.router({
    web: rpc.router({
      posts: rpc.router({
        list: query(
          list ?? (({ limit }) => ({ items: posts.slice(0, limit).map(listed), total: posts.length }))
        ),
        get: query(get ?? (({ slug }) => posts.find((p) => p.slug === slug))),
        index: query(() => posts.map(({ slug, updatedAt }) => ({ slug, updatedAt }))),
      }),
    }),
  })
  answer = async (req) => {
    const url = new URL(req.url)
    if (url.hostname === "idp.example.test") return Response.json({ access_token: "feed-test", expires_in: 300 })
    // The sitemap's other sections have nothing here
    if (!url.pathname.includes("web.posts")) return new Response("[]", { status: 500 })
    return fetchRequestHandler({ endpoint: "/api/trpc", router, req })
  }
  for (const method of ["error", "warn"]) t.mock.method(console, method, () => {})
}

const getFeed = (path) => feed.options.server.handlers.GET({ request: new Request(`https://site.example.test${path}`) })

// CI installs it: there a missing `xmllint` fails the tests instead of skipping them
const skip = !process.env.CI && Boolean(spawnSync("xmllint", ["--version"]).error)
/** What an XML parser reads at `path`; the parse fails for a document that isn't well formed */
function xpath(xml, path) {
  const result = spawnSync("xmllint", ["--xpath", `string(${path})`, "-"], { input: xml, encoding: "utf8" })
  assert.equal(result.status, 0, result.stderr)
  return result.stdout.replace(/\n$/, "")
}

test("the feed is well formed and gives back special characters as written", { skip }, async (t) => {
  backend(t, [SPECIAL, post("due", 19)])
  const response = await getFeed("/en/blog/feed.xml")
  assert.equal(response.status, 200)
  assert.equal(response.headers.get("Content-Type"), "application/rss+xml; charset=utf-8")
  const xml = await response.text()

  const first = "/rss/channel/item[1]"
  assert.equal(xpath(xml, "count(/rss/channel/item)"), "2")
  assert.equal(xpath(xml, "/rss/channel/language"), "en")
  assert.equal(xpath(xml, "/rss/channel/link"), "https://site.example.test/en/blog")
  assert.equal(xpath(xml, `${first}/title`), 'Fish & <chips> "today" ]]> end')
  assert.equal(xpath(xml, `${first}/link`), "https://site.example.test/en/blog/speciale")
  assert.equal(xpath(xml, `${first}/pubDate`), "Fri, 20 Nov 2026 10:00:00 GMT")
  assert.equal(xpath(xml, `${first}/*[local-name()="creator"]`), "Ada & Co")
  assert.equal(xpath(xml, `${first}/category`), "Uni <life>")
  assert.equal(xpath(xml, `${first}/description`), "&#60;b&#62;not bold&#60;/b&#62; &#38; co")

  const html = xpath(xml, `${first}/*[local-name()="encoded"]`)
  assert.match(html, /<a href="https:\/\/site\.example\.test\/en\/progetti">projects<\/a>/)
  assert.match(html, /<a href="https:\/\/site\.example\.test\/documenti\/file\/x\.pdf">/)
  assert.match(html, /<img src="https:\/\/img\.example\.test\/1\.webp\?a=1&#38;b=2" alt="A &#34;cover&#34;">/)
  assert.match(html, /<figcaption>A &#60;caption&#62;<\/figcaption>/)
  assert.match(html, /<pre><code>if \(a &#60; b &#38;&#38; c\) x = &#39;\]\]&#62;&#39;<\/code><\/pre>/)
  assert.match(html, /<sup>1<\/sup>[\s\S]*<ol>\n<li><p>The note\.<\/p><\/li>/)
  assert.doesNotMatch(html, /<script|href="\/|src="\//)
})

test("a CDATA section keeps its own end inside it", { skip }, () => {
  const text = "a ]]> b ]]]]> <c>"
  assert.equal(xpath(`<r>${cdata(text)}</r>`, "/r"), text)
})

test("the feed has the 20 latest articles, in Italian without a prefix", async (t) => {
  const posts = Array.from({ length: 25 }, (_, index) => post(`post-${index}`, 10))
  let running = 0
  let most = 0
  backend(t, posts, {
    get: async ({ slug }) => {
      most = Math.max(most, ++running)
      await new Promise((resolve) => setImmediate(resolve))
      running--
      return posts.find((p) => p.slug === slug)
    },
  })
  const xml = await (await getFeed("/blog/feed.xml")).text()
  assert.equal(xml.match(/<item>/g).length, 20)
  // All published at the same time, as scheduled posts can be
  assert.equal(new Set(xml.match(/<guid[^>]*>[^<]+/g)).size, 20)
  assert.match(xml, /<link>https:\/\/site\.example\.test\/blog\/post-0<\/link>/)
  assert.match(xml, /Testo post-19/)
  assert.ok(most > 1, "the bodies are asked for together")
})

test("an article unpublished meanwhile is left out; any other failure fails the feed", async (t) => {
  const posts = [post("uno", 20), post("due", 19)]
  const failing = (error) => ({
    get: ({ slug }) => {
      if (slug === "due") throw error
      return posts[0]
    },
  })
  const gone = new TRPCError({ code: "NOT_FOUND", cause: Object.assign(new Error(), { reason: "POST_NOT_FOUND" }) })
  backend(t, posts, failing(gone))
  assert.equal((await (await getFeed("/blog/feed.xml")).text()).match(/<item>/g).length, 1)

  backend(t, posts, failing(new TRPCError({ code: "INTERNAL_SERVER_ERROR" })))
  const response = await getFeed("/blog/feed.xml")
  assert.equal(response.status, 503)
  assert.equal(response.headers.get("Cache-Control"), "no-store")
})

test("the articles are read once every five minutes, for all readers and both languages", async (t) => {
  let posts = [post("uno", 20)]
  let calls = 0
  backend(t, posts, {
    list: () => {
      calls++
      return { items: posts, total: posts.length }
    },
    get: ({ slug }) => {
      calls++
      return posts.find((p) => p.slug === slug)
    },
  })
  const [italian, english] = await Promise.all([getFeed("/blog/feed.xml"), getFeed("/en/blog/feed.xml")])
  assert.match(await italian.text(), /Testo uno/)
  assert.match(await english.text(), /Text uno/)
  assert.equal(calls, 2, "one list and one article, shared by who asks together")

  posts = [post("due", 21), ...posts]
  now += 299_000
  assert.doesNotMatch(await (await getFeed("/blog/feed.xml")).text(), /Testo due/)
  assert.equal(calls, 2)

  now += 1000
  assert.match(await (await getFeed("/blog/feed.xml")).text(), /Testo due/)
  assert.equal(calls, 5)
})

test("a failure isn't kept: the next reader asks again", async (t) => {
  let failing = true
  backend(t, [], {
    list: () => {
      if (failing) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" })
      return { items: [], total: 0 }
    },
  })
  assert.equal((await getFeed("/blog/feed.xml")).status, 503)
  failing = false
  assert.equal((await getFeed("/blog/feed.xml")).status, 200)
})

test("a body that fails stops the requests for the others", { timeout: 5000 }, async (t) => {
  const posts = [post("uno", 20), post("due", 19)]
  const waiting = Promise.withResolvers()
  backend(t, posts)
  const reply = answer
  answer = async (req) => {
    const { pathname, search } = new URL(req.url)
    if (!pathname.includes("web.posts.get")) return reply(req)
    if (search.includes("due")) {
      await waiting.promise
      return new Response("[]", { status: 500 })
    }
    return new Promise((_, reject) => {
      req.signal.addEventListener("abort", () => reject(req.signal.reason))
      waiting.resolve(req.signal)
    })
  }
  assert.equal((await getFeed("/blog/feed.xml")).status, 503)
  assert.equal((await waiting.promise).aborted, true)
})

test("a backend that doesn't answer doesn't hold the feed beyond the deadline", { timeout: 5000 }, async (t) => {
  const asked = Promise.withResolvers()
  t.after(() => asked.resolve())
  backend(t, [], {
    list: () => {
      asked.resolve()
      return new Promise(() => {})
    },
  })
  t.mock.timers.enable({ apis: ["setTimeout"] })
  const pending = getFeed("/blog/feed.xml")
  t.mock.timers.tick(0)
  await asked.promise
  t.mock.timers.tick(15_000)
  assert.equal((await pending).status, 503)
})

test("the sitemap lists the blog and every article with its last update", async (t) => {
  backend(t, [post("uno", 20, { updatedAt: "2026-12-02T09:00:00.000Z" }), post("due", 19)])
  const xml = await (await sitemap.options.server.handlers.GET()).text()
  for (const [path, at] of [
    ["/blog", "2026-12-02T09:00:00.000Z"],
    ["/en/blog", "2026-12-02T09:00:00.000Z"],
    ["/blog/uno", "2026-12-02T09:00:00.000Z"],
    ["/en/blog/due", "2026-11-19T10:00:00.000Z"],
  ]) {
    assert.ok(xml.includes(`<loc>https://site.example.test${path}</loc>\n<lastmod>${at}</lastmod>`), path)
  }
})

test("without a published post the sitemap has no blog", async (t) => {
  backend(t, [])
  const xml = await (await sitemap.options.server.handlers.GET()).text()
  assert.doesNotMatch(xml, /\/blog/)
})

const metaOf = (head, key) => head.meta.filter((tag) => (tag.property ?? tag.name) === key).map((tag) => tag.content)
const head = (published) =>
  articleHead(
    { ...articleSummary(published, "en"), slug: published.slug, publishedAt: published.publishedAt, authorName: "Ada" },
    { origin: "https://site.example.test", locale: "en", imageAlt: "Blog cover" }
  )

test("an article is previewed with its own cover, large, and described to search engines", () => {
  const result = head({ ...SPECIAL, titleEn: "</script><script>", updatedAt: "2026-12-02T09:00:00.000Z" })
  assert.deepEqual(metaOf(result, "og:image"), ["https://img.example.test/1.jpg"])
  assert.deepEqual(metaOf(result, "og:image:width"), ["1200"])
  assert.deepEqual(metaOf(result, "og:image:height"), ["630"])
  assert.deepEqual(metaOf(result, "og:image:alt"), ['A "cover"'])
  assert.deepEqual(metaOf(result, "og:type"), ["article"])
  assert.deepEqual(metaOf(result, "twitter:card"), ["summary_large_image"])
  assert.deepEqual(metaOf(result, "article:published_time"), ["2026-11-20T10:00:00.000Z"])
  assert.deepEqual(metaOf(result, "article:modified_time"), ["2026-12-02T09:00:00.000Z"])

  const [{ children }] = result.scripts
  assert.ok(!children.includes("<"), "nothing can close the script")
  const posting = JSON.parse(children)
  assert.equal(posting["@type"], "BlogPosting")
  assert.equal(posting.headline, "</script><script>")
  assert.equal(posting.inLanguage, "en")
  assert.equal(posting.url, "https://site.example.test/en/blog/speciale")
  assert.equal(posting.author.name, "Ada")
  assert.equal(posting.publisher.name, "PoliNetwork APS")
  assert.equal(posting.datePublished, "2026-11-20T10:00:00.000Z")
  assert.equal(posting.dateModified, "2026-12-02T09:00:00.000Z")
})

test("an article without a cover has the blog's picture, and no update it never had", () => {
  const result = head(post("uno", 20))
  assert.deepEqual(metaOf(result, "og:image"), ["https://site.example.test/blog_meta.png"])
  assert.deepEqual(metaOf(result, "og:image:alt"), ["Blog cover"])
  assert.deepEqual(metaOf(result, "article:modified_time"), [])
})
