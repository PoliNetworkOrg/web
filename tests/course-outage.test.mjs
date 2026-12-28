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
// (`fetchCourseExists`, `fetchCourseGroups`), and answer a missing course with a 404. During a backend outage,
// `getVisibleGroups` rejects so course and level pages surface an error instead of a false 404 or empty list.
test("an outage is not an empty group list", async () => {
  await quietly(() => assert.rejects(getVisibleGroups()))
})

test("an outage does not list a level as having no courses", async () => {
  await quietly(() => assert.rejects(getCoursesForLevel("ingegneria", "triennale")))
})
