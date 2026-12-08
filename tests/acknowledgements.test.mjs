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

const { createDirectory, filterDirectory, groupByPerson, hasCredits, manualPersonKey } = await import(
  "../src/components/acknowledgements/directory.ts"
)

const credit = (id, name, tag = null, tagEn = null, contributorKey = null) => ({ id, name, tag, tagEn, contributorKey })
const data = {
  projects: [
    {
      id: 1,
      name: "Redesign Sito Web",
      nameEn: "Website redesign",
      url: null,
      credits: [],
      sections: [
        { id: 1, name: "Design", nameEn: "", icon: "palette", credits: [credit(1, "Caterina Viola", "Design system")] },
        {
          id: 2,
          name: "Sviluppo",
          nameEn: "Development",
          icon: "code",
          credits: [credit(2, "Lorenzo Corallo", "Dev & reviewer", "Dev and reviewer"), credit(3, "Niccolò Rossi")],
        },
        { id: 3, name: "Vuota", nameEn: "", icon: null, credits: [] },
      ],
    },
    {
      id: 2,
      name: "WeBeepSync",
      nameEn: "",
      url: null,
      credits: [credit(10, "Lorenzo Corallo"), credit(11, "Mario Verdi")],
      sections: [],
    },
    {
      id: 3,
      name: "PoliNetwork Auth",
      nameEn: "",
      url: "https://github.com/PoliNetworkOrg/auth",
      credits: [credit(12, "Mario  verdi", "Lead")],
      sections: [],
    },
    { id: 4, name: "Vuoto", nameEn: "", url: null, credits: [], sections: [] },
  ],
}
const directory = (locale = "it") => createDirectory(data, locale)
const names = (projects) => projects.flatMap(({ groups }) => groups.flatMap(({ entries }) => entries.map((e) => e.name)))

test("projects become cards in their order: wide with sections, narrow without, never empty", () => {
  const cards = directory()
  assert.deepEqual(
    cards.map(({ title, wide }) => [title, wide]),
    [
      ["Redesign Sito Web", true],
      ["WeBeepSync", false],
      ["PoliNetwork Auth", false],
    ]
  )
  assert.deepEqual(
    cards[0].groups.map(({ title, icon }) => [title, icon]),
    [
      ["Design", "palette"],
      ["Sviluppo", "code"],
    ]
  )
  assert.equal(cards[1].groups[0].title, undefined)
  assert.equal(cards[0].groups[1].entries[0].detail, "Dev & reviewer")
  const english = directory("en")
  assert.equal(english[0].title, "Website redesign")
  assert.equal(english[0].groups[1].title, "Development")
  assert.equal(english[0].groups[1].entries[0].detail, "Dev and reviewer")
  // An English text left empty shows the Italian one
  assert.equal(english[0].groups[0].entries[0].detail, "Design system")
  assert.equal(hasCredits(data), true)
  assert.equal(hasCredits({ projects: [data.projects[3]] }), false)
  assert.deepEqual(createDirectory({ projects: [] }, "it"), [])
})

test("a project title links only when the dashboard sets a URL", () => {
  const [website, webeep, auth] = directory()
  assert.equal(website.href, undefined)
  assert.equal(webeep.href, undefined)
  assert.equal(auth.href, "https://github.com/PoliNetworkOrg/auth")
  const cleared = { ...data.projects[2], url: null }
  assert.equal(createDirectory({ projects: [cleared] }, "it")[0].href, undefined)
})

test("migrated catalog links work in both views and languages until the dashboard clears them", () => {
  const migrated = {
    ...data.projects[1],
    name: "Webeepsync",
    nameEn: "WeBeep Sync",
    url: "/progetti/webeep-sync",
  }
  for (const locale of ["it", "en"]) {
    const [project] = createDirectory({ projects: [migrated] }, locale)
    const [person] = groupByPerson([project])
    assert.equal(project.href, migrated.url)
    assert.equal([...person.contributions.values()][0].href, migrated.url)

    const [cleared] = createDirectory({ projects: [{ ...migrated, url: null }] }, locale)
    const [clearedPerson] = groupByPerson([cleared])
    assert.equal(cleared.href, undefined)
    assert.equal([...clearedPerson.contributions.values()][0].href, undefined)
  }
})

test("the search ignores accents and case, and a picked person keeps only their credits", () => {
  assert.deepEqual(names(filterDirectory(directory(), "niccolo")), ["Niccolò Rossi"])
  assert.deepEqual(names(filterDirectory(directory(), "  VERDI ")), ["Mario Verdi", "Mario  verdi"])
  assert.deepEqual(filterDirectory(directory(), "nobody"), [])
  const picked = filterDirectory(directory(), "Lorenzo Corallo", manualPersonKey("lorenzo  corallo"))
  assert.deepEqual(names(picked), ["Lorenzo Corallo", "Lorenzo Corallo"])
  // Empty sections are dropped once filtered, and the card keeps its width
  assert.deepEqual(
    picked[0].groups.map(({ title }) => title),
    ["Sviluppo"]
  )
  assert.equal(picked[0].wide, true)
})

test("by person, each person lists the projects they worked on with their section and tag", () => {
  const people = groupByPerson(directory())
  assert.deepEqual(
    people.map(({ name }) => name),
    ["Lorenzo Corallo", "Mario Verdi", "Caterina Viola", "Niccolò Rossi"]
  )
  const contributions = (person) =>
    [...person.contributions.values()].map(({ name, detail, href }) => ({ name, detail, href }))
  assert.deepEqual(contributions(people[0]), [
    { name: "Redesign Sito Web", detail: "Sviluppo · Dev & reviewer", href: undefined },
    { name: "WeBeepSync", detail: undefined, href: undefined },
  ])
  // The same person written with other spacing or case is one person
  assert.deepEqual(contributions(people[1]), [
    { name: "WeBeepSync", detail: undefined, href: undefined },
    { name: "PoliNetwork Auth", detail: "Lead", href: "https://github.com/PoliNetworkOrg/auth" },
  ])
})


test("linked homonyms stay separate and selecting one keeps only that record's credits", () => {
  const cards = createDirectory({
    projects: [
      { ...data.projects[1], credits: [credit(21, "Mario Verdi", "Design", null, "opaque-a"), credit(22, "Mario Verdi", "IT", null, "opaque-b")] },
      { ...data.projects[2], credits: [credit(23, "Mario Verdi", "Lead", null, "opaque-a"), credit(24, "Mario Verdi")] },
    ],
  }, "it")
  const people = groupByPerson(cards)
  assert.deepEqual(people.map(({ id, contributions }) => [id, contributions.size]), [
    ["linked:opaque-a", 2], ["linked:opaque-b", 1], ["name:mario verdi", 1],
  ])
  assert.deepEqual(contributionIds(filterDirectory(cards, "Mario Verdi", "linked:opaque-b")), [22])
})

const contributionIds = (projects) => projects.flatMap(({ groups }) => groups.flatMap(({ entries }) => entries.map(({ id }) => id)))

test("every credit declares a non-empty contributor key or explicitly uses a manual name", async () => {
  const { acknowledgementsSchema } = await import("../src/queries/acknowledgements.contract.ts")
  const input = (row) => ({ projects: [{ ...data.projects[1], credits: [row] }] })
  const manual = credit(30, "Mario Verdi")
  const { contributorKey, ...withoutKey } = manual
  assert.equal(acknowledgementsSchema.safeParse(input(withoutKey)).success, false)
  assert.equal(acknowledgementsSchema.safeParse(input({ ...manual, contributorKey: "" })).success, false)
  assert.equal(acknowledgementsSchema.parse(input(manual)).projects[0].credits[0].contributorKey, contributorKey)
  assert.equal(
    acknowledgementsSchema.parse(input({ ...manual, contributorKey: "opaque-a" })).projects[0].credits[0].contributorKey,
    "opaque-a"
  )
})
