import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { registerHooks, stripTypeScriptTypes } from "node:module"
import test from "node:test"

// Exercise the real report flows with a stubbed backend and request: the address is whatever the test puts in
// `globalThis.requestHeaders`, and each call that reaches the backend is recorded.
const backend = "data:text/javascript," + encodeURIComponent(
  "export const trpc = { web: { reports: { create: { mutate: (input) => globalThis.linkReportMutate(input) } } } };" +
    " export const sendProblemReport = (report) => globalThis.problemReportSend(report)"
)
const server = "data:text/javascript," + encodeURIComponent(
  "export const getRequestHeader = (name) => globalThis.requestHeaders?.[name.toLowerCase()]"
)
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "@/lib/backend.server") return { url: backend, shortCircuit: true }
    if (specifier === "@tanstack/react-start/server") return { url: server, shortCircuit: true }
    if (specifier.startsWith("@/")) {
      const path = new URL(`../src/${specifier.slice(2)}`, import.meta.url)
      const file = existsSync(`${path.pathname}.ts`) ? `${path.href}.ts` : `${path.href}/index.ts`
      return { url: file, shortCircuit: true }
    }
    if (specifier.startsWith(".") && context.parentURL?.endsWith(".ts") && !/\.\w+$/.test(specifier)) {
      return { url: new URL(`${specifier}.ts`, context.parentURL).href, shortCircuit: true }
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

const { clientKey, createRateLimiter, LINK_REPORTS_PER_HOUR, PROBLEM_REPORTS_PER_HOUR } = await import(
  "../src/lib/report-limit.server.ts"
)
const { reportGroupLink } = await import("../src/queries/groups.server.ts")
const { submitProblemReport } = await import("../src/components/problem-report/submit.server.ts")

const HOUR = 60 * 60 * 1000

test("a client is refused past its allowance, and allowed again when its window is over", () => {
  let time = 0
  const limiter = createRateLimiter({ limit: 3, windowMs: HOUR, now: () => time })
  assert.deepEqual([1, 2, 3, 4].map(() => limiter.take("a")), [true, true, true, false])
  time = HOUR - 1
  assert.equal(limiter.take("a"), false)
  time = HOUR
  assert.equal(limiter.take("a"), true)
})

test("clients are counted apart", () => {
  const limiter = createRateLimiter({ limit: 1, windowMs: HOUR, now: () => 0 })
  assert.equal(limiter.take("a"), true)
  assert.equal(limiter.take("a"), false)
  assert.equal(limiter.take("b"), true)
})

test("expired counts are deleted on the next call, whoever makes it", () => {
  let time = 0
  const limiter = createRateLimiter({ limit: 5, windowMs: HOUR, now: () => time })
  limiter.take("a")
  time = 10
  limiter.take("b")
  assert.equal(limiter.size, 2)
  time = HOUR
  limiter.take("c")
  assert.equal(limiter.size, 2) // "a" is gone, "b" has 10 ms left
  time = HOUR + 10
  limiter.take("c")
  assert.equal(limiter.size, 1)
})

test("the number of clients counted at once is bounded", () => {
  let time = 0
  const limiter = createRateLimiter({ limit: 1, windowMs: HOUR, maxClients: 100, now: () => time++ })
  for (let index = 0; index < 1000; index++) limiter.take(`client ${index}`)
  assert.equal(limiter.size, 100)
  // The newest are kept
  assert.equal(limiter.take("client 999"), false)
})

test("the client is its Cloudflare address, an IPv6 address by its /64", () => {
  assert.equal(clientKey("198.51.100.7"), "198.51.100.7")
  assert.equal(clientKey(" 198.51.100.7 "), "198.51.100.7")
  assert.equal(clientKey("2001:db8:1:2::1"), "2001:db8:1:2::/64")
  assert.equal(clientKey("2001:db8:1:2:ffff:ffff:ffff:9"), "2001:db8:1:2::/64")
  assert.equal(clientKey("2001:0DB8:0001:0002:0000:0000:0000:0001"), "2001:db8:1:2::/64")
  assert.notEqual(clientKey("2001:db8:1:3::1"), clientKey("2001:db8:1:2::1"))
  assert.equal(clientKey("::1"), "0:0:0:0::/64")
  assert.equal(clientKey("2001:db8::"), "2001:db8:0:0::/64")
  assert.equal(clientKey("::ffff:198.51.100.7"), "198.51.100.7")
  for (const value of [undefined, null, "", "unknown", "198.51.100.7, 10.0.0.1", "not an address"]) {
    assert.equal(clientKey(value), "unknown", String(value))
  }
})

test("one client cannot use up the backend's 30 problem reports an hour for the whole site", () => {
  assert.ok(PROBLEM_REPORTS_PER_HOUR * 5 <= 30)
  assert.ok(LINK_REPORTS_PER_HOUR >= 10)
})

const linkReport = { reportType: "missing", label: "x", details: "y" }

test("link reports from one client stop reaching the backend past its allowance", async () => {
  const sent = []
  globalThis.linkReportMutate = async (input) => void sent.push(input)
  globalThis.requestHeaders = { "cf-connecting-ip": "203.0.113.1", "x-forwarded-for": "10.0.0.1" }
  for (let index = 0; index < LINK_REPORTS_PER_HOUR; index++) assert.deepEqual(await reportGroupLink(linkReport), { ok: true })
  assert.equal(sent.length, LINK_REPORTS_PER_HOUR)

  assert.deepEqual(await reportGroupLink(linkReport), { ok: false, error: "RATE_LIMITED" })
  // Another forwarded address, or another address in the same /64 of an IPv6 client, is the same client
  globalThis.requestHeaders = { "cf-connecting-ip": "203.0.113.1", "x-forwarded-for": "10.9.9.9" }
  assert.deepEqual(await reportGroupLink(linkReport), { ok: false, error: "RATE_LIMITED" })
  assert.equal(sent.length, LINK_REPORTS_PER_HOUR)

  globalThis.requestHeaders = { "cf-connecting-ip": "203.0.113.2" }
  assert.deepEqual(await reportGroupLink(linkReport), { ok: true })
  assert.equal(sent.length, LINK_REPORTS_PER_HOUR + 1)
})

test("an IPv6 client counts by its /64", async () => {
  const sent = []
  globalThis.linkReportMutate = async (input) => void sent.push(input)
  for (let index = 0; index < LINK_REPORTS_PER_HOUR + 5; index++) {
    globalThis.requestHeaders = { "cf-connecting-ip": `2001:db8:5:6::${(index + 1).toString(16)}` }
    await reportGroupLink(linkReport)
  }
  assert.equal(sent.length, LINK_REPORTS_PER_HOUR)
})

function form(fields) {
  const data = new FormData()
  for (const [name, value] of Object.entries(fields)) data.set(name, value)
  return data
}

const validReport = {
  email: "student@example.com",
  subject: "The search is broken",
  description: "Searching for a course shows nothing at all.",
}

test("problem reports from one client stop reaching the backend past its allowance", async () => {
  const sent = []
  globalThis.problemReportSend = async (report) => {
    sent.push(report)
    return 204
  }
  globalThis.requestHeaders = { "cf-connecting-ip": "203.0.113.50" }

  // Submissions sent back for their fields, and the honeypot's, use none of the allowance
  for (let index = 0; index < 10; index++) {
    assert.equal((await submitProblemReport(form({ ...validReport, email: "no" }), "it")).status, "error")
    assert.equal((await submitProblemReport(form({ ...validReport, website: "x" }), "it")).status, "success")
  }
  assert.equal(sent.length, 0)

  for (let index = 0; index < PROBLEM_REPORTS_PER_HOUR; index++) {
    assert.equal((await submitProblemReport(form(validReport), "it")).status, "success")
  }
  assert.equal(sent.length, PROBLEM_REPORTS_PER_HOUR)

  const refused = await submitProblemReport(form(validReport), "it")
  assert.equal(refused.status, "error")
  assert.match(refused.message, /^Al momento non possiamo accettare altre segnalazioni\./)
  assert.match(refused.message, /it@polinetwork\.org/)
  assert.deepEqual(refused.values, validReport)
  const english = await submitProblemReport(form(validReport), "en")
  assert.match(english.message, /^We can’t accept more reports right now\./)
  assert.equal(sent.length, PROBLEM_REPORTS_PER_HOUR)

  globalThis.requestHeaders = { "cf-connecting-ip": "203.0.113.51" }
  assert.equal((await submitProblemReport(form(validReport), "it")).status, "success")
  assert.equal(sent.length, PROBLEM_REPORTS_PER_HOUR + 1)
})

test("when the backend's cap for the whole site is reached, the visitor is not told it is their fault", async () => {
  globalThis.problemReportSend = async () => 429
  globalThis.requestHeaders = { "cf-connecting-ip": "203.0.113.60" }
  const { message } = await submitProblemReport(form(validReport), "it")
  assert.doesNotMatch(message, /Hai inviato/)
  assert.match(message, /it@polinetwork\.org/)
})
