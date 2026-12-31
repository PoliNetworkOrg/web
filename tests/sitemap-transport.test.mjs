import assert from "node:assert/strict"
import { generateKeyPairSync } from "node:crypto"
import { readFileSync } from "node:fs"
import { registerHooks, stripTypeScriptTypes } from "node:module"
import test from "node:test"
import { setImmediate } from "node:timers/promises"
import { initTRPC } from "@trpc/server"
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

test("the sitemap cancels a stalled groups request and keeps the healthy backend sections", { timeout: 5000 }, async (t) => {
  const { privateKey } = generateKeyPairSync("ed25519")
  Object.assign(process.env, {
    BACKEND_URL: "https://backend.example.test",
    SITE_URL: "https://site.example.test",
    IDP_PUBLIC_URL: "https://idp.example.test",
    IDP_INTERNAL_URL: "https://idp.example.test",
    OAUTH_BACKEND_RESOURCE_URI: "https://backend.example.test",
    OAUTH_WEBSITE_CLIENT_ID: "sitemap-test",
    OAUTH_WEBSITE_PRIVATE_JWK: JSON.stringify({ ...privateKey.export({ format: "jwk" }), alg: "EdDSA", kid: "test" }),
  })

  const stalled = Promise.withResolvers()
  t.after(() => stalled.resolve([]))
  const rpc = initTRPC.create({ transformer: SuperJSON })
  const router = rpc.router({
    "web.projects.getAllProjects": rpc.procedure.query(() => [{ slug: "example-project" }]),
    "groups.search.getAll": rpc.procedure.query(() => stalled.promise),
    "web.documents.getCatalog": rpc.procedure.query(() => [
      { slug: "regulations", documents: [{ slug: "example-document", latest: { file: "example.pdf" } }] },
    ]),
    "web.posts.index": rpc.procedure.query(() => []),
  })
  const dispatched = Promise.withResolvers()
  const requests = new Map()
  t.mock.method(globalThis, "fetch", async (input, init) => {
    const req = new Request(input, init)
    const url = new URL(req.url)
    if (url.hostname === "idp.example.test") {
      return Response.json({ access_token: "sitemap-test", expires_in: 300 })
    }
    assert.equal(url.hostname, "backend.example.test")
    requests.set(url.pathname, req.signal)
    if (url.pathname.includes("groups.search.getAll")) dispatched.resolve()
    return fetchRequestHandler({ endpoint: "/api/trpc", router, req })
  })
  t.mock.method(console, "error", () => {})
  const { Route } = await import("../src/routes/sitemap[.]xml.ts")
  t.mock.timers.enable({ apis: ["setTimeout"] })

  const pending = Route.options.server.handlers.GET()
  // Flush any batched requests and let the healthy HTTP responses settle before advancing the deadline.
  t.mock.timers.tick(0)
  await dispatched.promise
  await setImmediate()
  assert.deepEqual([...requests.keys()].sort(), [
    "/api/trpc/groups.search.getAll",
    "/api/trpc/web.documents.getCatalog",
    "/api/trpc/web.posts.index",
    "/api/trpc/web.projects.getAllProjects",
  ])
  const groupsSignal = requests.get("/api/trpc/groups.search.getAll")
  t.mock.timers.tick(14_999)
  assert.equal(groupsSignal.aborted, false)
  t.mock.timers.tick(1)
  const response = await pending

  assert.equal(groupsSignal.aborted, true)
  assert.equal(response.status, 200)
  const xml = await response.text()
  for (const path of ["/progetti/example-project", "/documenti/view/example-document", "/gruppi/didattica/design"]) {
    assert.ok(xml.includes(`<loc>https://site.example.test${path}</loc>`), path)
  }
})
