import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { registerHooks, stripTypeScriptTypes } from "node:module"
import test from "node:test"

// The backend is down: every groups call fails as an unreachable server would.
const OUTAGE = `export const trpc = { groups: { search: { getAll: { query: async () => {
  throw Object.assign(new Error("fetch failed"), { cause: { code: "ECONNREFUSED" } })
} } } } }`

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "@/lib/backend.server") {
      return { url: `data:text/javascript,${encodeURIComponent(OUTAGE)}`, shortCircuit: true }
    }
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

const { getCoursesForLevel, getVisibleGroups } = await import("../src/queries/groups.server.ts")

const quietly = async (body) => {
  const original = console.error
  console.error = () => {}
  try {
    return await body()
  } finally {
    console.error = original
  }
}

// The course pages (/guide/corso/… and /gruppi/didattica/…) decide that a course exists when it has visible groups
// (`fetchCourseExists`, `fetchCourseGroups`), and answer a missing course with a 404. `getVisibleGroups` turns a
// failed backend call into an empty list, so during an outage every course page answers 404 and every level lists no
// course. The todo tests below state the behaviour we want; they pass once an outage reaches the pages as an error.
test(
  "an outage is not an empty group list",
  { todo: "getVisibleGroups returns [] when the backend fails: course pages answer a false 404" },
  async () => {
    await quietly(() => assert.rejects(getVisibleGroups()))
  }
)

test(
  "an outage does not list a level as having no courses",
  { todo: "getCoursesForLevel inherits the empty list: the level page shows no courses" },
  async () => {
    await quietly(() => assert.rejects(getCoursesForLevel("ingegneria", "triennale")))
  }
)

test("today an outage reads as no groups (the behaviour the todo tests replace)", async () => {
  assert.deepEqual(await quietly(() => getVisibleGroups()), [])
})
