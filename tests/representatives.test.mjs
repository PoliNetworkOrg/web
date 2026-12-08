import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { runInNewContext } from "node:vm"
import test from "node:test"
import { transformWithOxc } from "vite"
import { councils as publishedCouncils } from "../src/components/representatives/constants.ts"

async function load(path, globals = {}) {
  const source = readFileSync(new URL(path, import.meta.url), "utf8")
  const { code } = await transformWithOxc(source, path, { lang: "tsx", jsx: { runtime: "classic" } })
  const exports = {}
  runInNewContext(code
    .replace(/^export\s+function\s+(\w+)/gm, (_, name) => `exports.${name} = ${name};\nfunction ${name}`)
    .replace(/^export\s+const\s+(\w+)\s*=/gm, "const $1 = exports.$1 ="),
    { exports, ...globals })
  return exports
}

const { filterCouncils, nameMatches, searchWords } = await load("../src/components/representatives/search.ts")

const councils = [
  { key: "informatica", school: "ingindinf", email: null, people: [{ name: "Niccolò Papini" }, { name: "Elia Falzoni" }] },
  { key: "pda", school: "auic", email: null, people: [{ name: "Zi Wei Matteo Zhan" }] },
]
const names = { informatica: "Ingegneria Informatica", pda: "Progettazione dell’Architettura" }
const course = (council) => names[council.key]
const keys = (words) => Array.from(filterCouncils(councils, searchWords(words), course), (council) => council.key)

test("published council data omits individual student email addresses", () => {
  for (const council of publishedCouncils) {
    assert.ok(council.people.every((person) => !("email" in person)), council.key)
  }
})

test("an empty search keeps every council", () => {
  assert.deepEqual(keys("   "), ["informatica", "pda"])
})

test("a search finds a council by its course, ignoring case and accents", () => {
  assert.deepEqual(keys("INFORMÀTICA"), ["informatica"])
  assert.deepEqual(keys("progettazione architettura"), ["pda"])
})

test("a search finds a council by one of its representatives", () => {
  assert.deepEqual(keys("niccolo papini"), ["informatica"])
  assert.deepEqual(keys("matteo"), ["pda"])
})

test("every word must match the same course or the same person", () => {
  assert.deepEqual(keys("papini zhan"), [])
})

test("only the names holding every word stand out", () => {
  assert.equal(nameMatches("Niccolò Papini", searchWords("niccolo")), true)
  assert.equal(nameMatches("Elia Falzoni", searchWords("niccolo")), false)
  assert.equal(nameMatches("Elia Falzoni", []), false)
})
