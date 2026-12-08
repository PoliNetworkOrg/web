import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { registerHooks, stripTypeScriptTypes } from "node:module"
import test from "node:test"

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

const { createDirectory, filterDirectory, groupByPerson, hasCredits, personKey } = await import(
  "../src/components/acknowledgements/directory.ts"
)

const entry = (id, name, detail = null, detailEn = null) => ({ id, name, detail, detailEn })
const data = {
  website: [
    { id: 1, title: "Project manager", titleEn: "Project manager", icon: "settings", entries: [entry(1, "Lorenzo Corallo")] },
    {
      id: 2,
      title: "Sviluppatori",
      titleEn: "Developers",
      icon: "code",
      entries: [entry(2, "Lorenzo Corallo", "Frontend"), entry(3, "Niccolò Rossi")],
    },
    { id: 3, title: "Vuoto", titleEn: "Empty", icon: "users", entries: [] },
  ],
  projects: [
    entry(10, "Lorenzo Corallo", "PoliAule"),
    entry(11, "Mario Verdi", "WeBeep Sync"),
    entry(12, "Mario Verdi", "Bot Telegram", "Telegram bot"),
    entry(13, "Federica Marino"),
  ],
}
const titles = { "projects.website": "Redesign sito web", "projects.projects": "I progetti di PoliNetwork" }
const catalog = [
  { slug: "poliaule", title: "PoliAule" },
  { slug: "webeep-sync", title: "WeBeepSync" },
]
const directory = (locale = "it") => createDirectory(data, locale, (key) => titles[key], catalog)
const names = (projects) => projects.flatMap(({ groups }) => groups.flatMap(({ entries }) => entries.map((e) => e.name)))

test("the dashboard's credits become the website card, without empty groups, and the projects card", () => {
  const [website, projects] = directory()
  assert.equal(website.id, "website")
  assert.deepEqual(
    website.groups.map(({ title }) => title),
    ["Project manager", "Sviluppatori", "Vuoto"]
  )
  assert.equal(projects.groups[0].entries.length, 4)
  assert.equal(directory("en")[0].groups[1].title, "Developers")
  assert.equal(hasCredits(data), true)
  assert.equal(hasCredits({ website: [{ ...data.website[2] }], projects: [] }), false)
  assert.deepEqual(createDirectory({ website: [], projects: [] }, "it", (key) => titles[key]), [])
})

test("a project credit links to its project when the catalog has it, by title or slug, ignoring spacing and case", () => {
  const credits = directory()[1].groups[0].entries
  assert.equal(credits[0].href, "/progetti/poliaule")
  assert.equal(credits[1].href, "/progetti/webeep-sync")
  assert.equal(credits[2].href, undefined)
  assert.equal(directory("en")[1].groups[0].entries[2].detail, "Telegram bot")
  // A role on the website is not a project
  assert.equal(directory()[0].groups[1].entries[0].href, undefined)
})

test("the search ignores accents and case, and a picked person keeps only their credits", () => {
  assert.deepEqual(names(filterDirectory(directory(), "niccolo")), ["Niccolò Rossi"])
  assert.deepEqual(names(filterDirectory(directory(), "  VERDI ")), ["Mario Verdi", "Mario Verdi"])
  assert.deepEqual(filterDirectory(directory(), "nobody"), [])
  const picked = filterDirectory(directory(), "Lorenzo Corallo", personKey("lorenzo  corallo"))
  assert.deepEqual(names(picked), ["Lorenzo Corallo", "Lorenzo Corallo", "Lorenzo Corallo"])
  // Empty groups are dropped once filtered
  assert.deepEqual(
    picked[0].groups.map(({ title }) => title),
    ["Project manager", "Sviluppatori"]
  )
})

test("by person, each website credit keeps its role and the people with most contributions come first", () => {
  const people = groupByPerson(directory())
  assert.deepEqual(
    people.map(({ name }) => name),
    ["Lorenzo Corallo", "Mario Verdi", "Niccolò Rossi", "Federica Marino"]
  )
  const lorenzo = [...people[0].contributions.values()].map(({ name, detail, href }) => ({ name, detail, href }))
  assert.deepEqual(lorenzo, [
    { name: "Redesign sito web", detail: "Project manager", href: undefined },
    { name: "Redesign sito web", detail: "Sviluppatori · Frontend", href: undefined },
    { name: "PoliAule", detail: undefined, href: "/progetti/poliaule" },
  ])
  const federica = [...people[3].contributions.values()]
  assert.equal(federica[0].name, "I progetti di PoliNetwork")
})
