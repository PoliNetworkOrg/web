import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { registerHooks, stripTypeScriptTypes } from "node:module"
import test from "node:test"

// Load the real request guard as a Nitro plugin, without Nitro.
const nitro = "data:text/javascript," + encodeURIComponent("export const definePlugin = (plugin) => plugin")
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "nitro") return { url: nitro, shortCircuit: true }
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

const { default: requestGuard } = await import("../src/server/request-guard.ts")
const { MAX_REQUEST_BODY, readBodyWithin } = await import("../src/server/limit-body.ts")

/** A body sent in 1 KiB pieces with no `Content-Length`, counting how many pieces were asked for */
function streamed(size) {
  const piece = new Uint8Array(1024).fill(97)
  const counter = { pulls: 0 }
  let sent = 0
  const body = new ReadableStream({
    pull(controller) {
      counter.pulls++
      if (sent >= size) return controller.close()
      const chunk = piece.subarray(0, Math.min(piece.byteLength, size - sent))
      sent += chunk.byteLength
      controller.enqueue(chunk.slice())
    },
  }, { highWaterMark: 0 })
  return { counter, request: new Request("http://localhost/_serverFn/x", { method: "POST", body, duplex: "half" }) }
}

/** The largest report the form accepts, as a browser without JavaScript posts it: 5,000 three-byte characters */
const worstReport = new URLSearchParams({
  email: `${"a".repeat(64)}@${"b".repeat(180)}.example`,
  subject: "€".repeat(120),
  description: "€".repeat(5000),
}).toString()

test("the limit leaves room for the largest valid problem report", () => {
  assert.ok(Buffer.byteLength(worstReport) > 40_000)
  assert.ok(Buffer.byteLength(worstReport) <= MAX_REQUEST_BODY)
})

test("a body without a length stops being read once it is over the limit", async () => {
  const { counter, request } = streamed(10 * MAX_REQUEST_BODY)
  assert.deepEqual(await readBodyWithin(request, MAX_REQUEST_BODY), { tooLarge: true })
  // 64 pieces fill the limit, the 65th goes over it
  assert.ok(counter.pulls <= 66, `${counter.pulls} pieces read`)
})

test("a declared length over the limit is refused without reading the body", async () => {
  const { counter, request } = streamed(MAX_REQUEST_BODY + 1)
  request.headers.set("content-length", String(MAX_REQUEST_BODY + 1))
  assert.deepEqual(await readBodyWithin(request, MAX_REQUEST_BODY), { tooLarge: true })
  assert.equal(counter.pulls, 0)
})

test("a body of exactly the limit is read whole", async () => {
  const { request } = streamed(MAX_REQUEST_BODY)
  const read = await readBodyWithin(request, MAX_REQUEST_BODY)
  assert.equal(read.tooLarge, false)
  assert.equal(read.body.byteLength, MAX_REQUEST_BODY)
  assert.ok(read.body.every((byte) => byte === 97))
})

test("a request without a body has nothing to read", async () => {
  assert.deepEqual(await readBodyWithin(new Request("http://localhost/"), MAX_REQUEST_BODY), {
    tooLarge: false,
    body: null,
  })
})

/** The request guard in front of a handler that parses the form, like the page's POST handler */
function guarded() {
  const app = {
    fetch: async (request) => {
      const form = await request.formData()
      return new Response(String(form.get("description")?.length ?? 0))
    },
  }
  requestGuard(app)
  return app
}

const formPost = (body, headers = {}) =>
  new Request("http://localhost/segnala-problema", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", ...headers },
    body,
    duplex: "half",
  })

test("the server answers 413 to a POST over the limit, before the page reads it", async () => {
  const app = guarded()
  const big = `description=${"a".repeat(1024 * 1024)}`

  const declared = await app.fetch(formPost(big, { "content-length": String(Buffer.byteLength(big)) }))
  assert.equal(declared.status, 413)
  assert.equal(declared.headers.get("cache-control"), "no-store")
  assert.match(declared.headers.get("content-type"), /^text\/plain/)
  assert.equal(await declared.text(), "Payload Too Large")

  const { request } = streamed(1024 * 1024)
  const chunked = await app.fetch(
    new Request("http://localhost/segnala-problema", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: request.body,
      duplex: "half",
    })
  )
  assert.equal(chunked.status, 413)
})

test("a POST within the limit reaches the page whole", async () => {
  const app = guarded()
  const response = await app.fetch(formPost(worstReport))
  assert.equal(response.status, 200)
  assert.equal(await response.text(), "5000")

  const { request } = streamed(MAX_REQUEST_BODY)
  const chunked = await app.fetch(
    new Request("http://localhost/segnala-problema", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: request.body,
      duplex: "half",
    })
  )
  assert.equal(chunked.status, 200)
})

test("a POST to a malformed path still reaches the 404 page with its body", async () => {
  let seen
  const app = {
    fetch: async (request) => {
      seen = { path: new URL(request.url).pathname, body: await request.text() }
      return new Response(null, { status: 404 })
    },
  }
  requestGuard(app)
  await app.fetch(new Request("http://localhost/no%69", { method: "POST", body: "description=x" }))
  assert.deepEqual(seen, { path: "/_not-found", body: "description=x" })
})

test("a POST whose body breaks off gets a 400 and never reaches the page", async () => {
  let reached = false
  const app = {
    fetch: async () => {
      reached = true
      return new Response()
    },
  }
  requestGuard(app)
  const body = new ReadableStream({
    start: (controller) => controller.enqueue(new Uint8Array(3)),
    pull: (controller) => controller.error(new Error("aborted")),
  })
  const response = await app.fetch(formPost(body))
  assert.equal(response.status, 400)
  assert.equal(response.headers.get("cache-control"), "no-store")
  assert.equal(reached, false)
})

test("the request passed on keeps what the server attached to it", async () => {
  const attached = { runtime: { name: "node" }, waitUntil: () => {}, ip: "192.0.2.1" }
  for (const path of ["/segnala-problema", "/no%69"]) {
    let seen
    const app = {
      fetch: async (request) => {
        seen = request
        return new Response()
      },
    }
    requestGuard(app)
    await app.fetch(Object.assign(new Request(`http://localhost${path}`, { method: "POST", body: "x" }), attached))
    assert.deepEqual({ runtime: seen.runtime, waitUntil: seen.waitUntil, ip: seen.ip }, attached)
  }
})
