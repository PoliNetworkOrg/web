import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { generateKeyPairSync } from "node:crypto"
import { once } from "node:events"
import { existsSync } from "node:fs"
import { createServer } from "node:http"
import test from "node:test"
import { setTimeout as sleep } from "node:timers/promises"
import { initTRPC } from "@trpc/server"
import { createHTTPHandler } from "@trpc/server/adapters/standalone"
import SuperJSON from "superjson"

// The built site (`pnpm build`) against a backend that puts the invite of every group in `link`, whatever the site's
// token may see. Pages carry the answers of the server functions that loaded them, so both are checked here; the
// search, which the browser calls later, is in `group-join-urls.test.mjs`.
const SERVER = new URL("../.output/server/index.mjs", import.meta.url).pathname
const INVITE = /t\.me(?:\/|\\u002F)(?:\+|%2B|joinchat)|chat\.whatsapp\.com/i

const COURSE = "didattica.design.triennale.design-della-moda"
const catalog = [
  { id: 1, title: "Fashion", type: "tg", labels: [COURSE], link: "https://t.me/+COURSE", code: "CRS234" },
  { id: 1, title: "Fashion", type: "wa", labels: [COURSE], link: "https://chat.whatsapp.com/COURSE", code: "CRS567" },
  { id: 2, title: "Housing", type: "tg", labels: ["extra"], link: "https://t.me/joinchat/EXTRA", code: "EXT234" },
  // Its invite hasn't reached the shortener yet
  { id: 3, title: "Unsynced group", type: "tg", labels: ["extra"], link: "https://t.me/+UNSYNCED", code: null },
].map(({ code, ...group }) => ({ ...group, hide: false, joinUrl: code && `https://polinet.cc/g/${code}` }))

const card = { title: "", titleEn: "", description: "", descriptionEn: "", icon: "users" }
const slot = (id, title, href, telegramGroup) => ({ ...card, id, group: "telegram", title, customTitle: "", href, telegramGroup })
const linked = ({ id, title, link, hide, joinUrl }) => ({ telegramId: id, title, link, hide, joinUrl })
const freshman = {
  resources: [{ ...card, id: "guide-1", group: "guides", title: "Guide", href: "https://example.org/guide" }],
  telegram: [
    slot("telegram-1", "Housing", catalog[2].link, linked(catalog[2])),
    slot("telegram-2", "Unsynced group", catalog[3].link, linked(catalog[3])),
    slot("telegram-3", "PoliNetwork", "https://t.me/polinetwork", null),
  ],
  faqs: [],
}

const listen = async (t, handler) => {
  const server = createServer(handler).listen(0, "127.0.0.1")
  await once(server, "listening")
  t.after(() => {
    server.closeAllConnections()
    server.close()
  })
  return `http://127.0.0.1:${server.address().port}`
}

const freePort = async () => {
  const server = createServer().listen(0, "127.0.0.1")
  await once(server, "listening")
  const { port } = server.address()
  server.close()
  await once(server, "close")
  return port
}

async function startSite(t) {
  const rpc = initTRPC.create({ transformer: SuperJSON })
  const router = rpc.router({
    groups: rpc.router({ search: rpc.router({ getAll: rpc.procedure.query(() => catalog) }) }),
    web: rpc.router({ freshman: rpc.router({ getContent: rpc.procedure.query(() => freshman) }) }),
  })
  const backend = await listen(t, createHTTPHandler({ router, basePath: "/api/trpc/" }))
  const idp = await listen(t, (_, response) => {
    response.setHeader("Content-Type", "application/json")
    response.end(JSON.stringify({ access_token: "test", token_type: "Bearer", expires_in: 300 }))
  })
  const { privateKey } = generateKeyPairSync("ed25519")
  const port = await freePort()
  const site = spawn(process.execPath, [SERVER], {
    env: {
      ...process.env,
      NODE_ENV: "production",
      HOST: "127.0.0.1",
      PORT: String(port),
      BACKEND_URL: backend,
      IDP_PUBLIC_URL: idp,
      IDP_INTERNAL_URL: idp,
      OAUTH_BACKEND_RESOURCE_URI: backend,
      OAUTH_WEBSITE_CLIENT_ID: "invite-links-test",
      OAUTH_WEBSITE_PRIVATE_JWK: JSON.stringify({ ...privateKey.export({ format: "jwk" }), alg: "EdDSA", kid: "test" }),
    },
    stdio: ["ignore", "ignore", "pipe"],
  })
  let errors = ""
  site.stderr.on("data", (chunk) => {
    errors += chunk
  })
  t.after(() => site.kill())

  const origin = `http://127.0.0.1:${port}`
  while (site.exitCode === null) {
    if (await fetch(`${origin}/robots.txt`).catch(() => null)) return { origin, errors: () => errors }
    await sleep(50)
  }
  assert.fail(`the site did not start:\n${errors}`)
}

test("no page shows an invite link: groups are linked by their short URL", {
  // CI builds the site first
  skip: !process.env.CI && !existsSync(SERVER) && "run `pnpm build` first",
  timeout: 60_000,
}, async (t) => {
  const site = await startSite(t)
  const pages = {
    "/gruppi/extra": ["EXT234"],
    "/en/gruppi/extra": ["EXT234"],
    "/gruppi/didattica/design/triennale/design-della-moda": ["CRS234", "CRS567"],
    "/gruppi/didattica/design/triennale": [],
    "/matricole": ["EXT234"],
    "/": [],
    "/faq": [],
    "/progetti": [],
    "/sitemap.xml": [],
  }
  await Promise.all(Object.entries(pages).map(async ([path, codes]) => {
    const response = await fetch(site.origin + path)
    const html = await response.text()
    assert.equal(response.status, 200, `${path} answered ${response.status}\n${site.errors()}`)
    assert.doesNotMatch(html, INVITE, path)
    for (const code of codes) {
      const [link] = html.match(new RegExp(`<a [^>]*href="https://polinet\\.cc/g/${code}"[^>]*>`)) ?? []
      assert.ok(link, `${path} links ${code}`)
      assert.match(link, /rel="[^"]*\bnofollow\b[^"]*"/, `${path} ${code}`)
    }
    if (path === "/matricole") {
      assert.match(html, /Unsynced group/)
      assert.match(html, /href="https:\/\/t\.me\/polinetwork"/)
    }
    if (path.endsWith("/extra")) assert.doesNotMatch(html, /Unsynced group/)
  }))
})
