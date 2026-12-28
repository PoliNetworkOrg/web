import assert from "node:assert/strict"
import { registerHooks } from "node:module"
import test from "node:test"

const backend = "data:text/javascript," + encodeURIComponent(`
  export const trpc = { groups: { search: {
    getAll: { query: async () => globalThis.catalog },
    search: { query: async () => ({ groups: globalThis.searchResults, count: globalThis.searchResults.length }) }
  } }, web: { reports: { create: { mutate: (input) => globalThis.saveReport(input) } } } }
`)

const reportLimit = "data:text/javascript," + encodeURIComponent("export const takeLinkReport = () => () => {}")

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "@/lib/backend.server") return { url: backend, shortCircuit: true }
    if (specifier === "@/lib/report-limit.server") return { url: reportLimit, shortCircuit: true }
    if (specifier.startsWith("@/")) {
      return { url: new URL(`../src/${specifier.slice(2)}.ts`, import.meta.url).href, shortCircuit: true }
    }
    return nextResolve(specifier, context)
  },
})

const { getVisibleGroups, searchGroups, reportGroupLink } = await import("../src/queries/groups.server.ts")
const { mergeGroupsByTitle } = await import("../src/utils/merge-groups.ts")

const telegramUrl = "https://polinet.cc/g/ABC23"
const whatsappUrl = "https://polinet.cc/g/DEF45"
const telegram = {
  id: 21,
  title: "Test group",
  type: "tg",
  hide: false,
  labels: ["extra"],
  link: "https://t.me/+EXAMPLE",
  joinUrl: telegramUrl,
}
const whatsapp = { ...telegram, id: 42, type: "wa", link: "https://chat.whatsapp.com/EXAMPLE", joinUrl: whatsappUrl }

test("the course and extra groups payloads use short URLs and retain platform IDs", async () => {
  globalThis.catalog = [
    telegram,
    whatsapp,
    { ...telegram, id: 3, hide: true },
    { ...telegram, id: 4, joinUrl: "https://t.me/joinchat/EXAMPLE" },
  ]
  const groups = await getVisibleGroups()
  assert.deepEqual(groups, [
    { id: 21, title: "Test group", type: "tg", labels: ["extra"], joinUrl: telegramUrl },
    { id: 42, title: "Test group", type: "wa", labels: ["extra"], joinUrl: whatsappUrl },
  ])
  assert.deepEqual(mergeGroupsByTitle(groups), [{
    key: "tg:21",
    title: "Test group",
    tgJoinUrl: telegramUrl,
    tgGroupId: 21,
    waJoinUrl: whatsappUrl,
    waGroupId: 42,
  }])
})

test("the search server function's data never contains raw invites, even with a legacy backend response", async () => {
  globalThis.searchResults = [
    { ...telegram, telegramId: 21 },
    { ...whatsapp, telegramId: 42, joinUrl: null },
    { telegramId: 77, title: "Legacy group", type: "tg", link: "https://t.me/joinchat/EXAMPLE", hide: false },
    { ...whatsapp, telegramId: 3, hide: true },
  ]
  const payload = await searchGroups("test")
  assert.deepEqual(payload, [{ telegramId: 21, title: "Test group", type: "tg", joinUrl: telegramUrl }])
  assert.doesNotMatch(JSON.stringify(payload), /t\.me\/(?:\+|joinchat\/)|chat\.whatsapp\.com\//)
})

test("a broken-link report forwards the platform, group ID and short URL to the backend", async (t) => {
  const saveReport = t.mock.fn(async () => {})
  globalThis.saveReport = saveReport
  const input = { groupId: 42, type: "wa", reportType: "broken_link", reportedLink: whatsappUrl }
  assert.deepEqual(await reportGroupLink(input), { ok: true })
  assert.deepEqual(saveReport.mock.calls[0].arguments, [input])
})
