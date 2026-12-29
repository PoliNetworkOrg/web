import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { buildMonths, dayCategories } from "../src/components/calendar/data.ts"

const days = buildMonths().flatMap((month) => month.days)
const dayByIso = new Map(days.map((day) => [day.iso, day]))
const itLegend = JSON.parse(readFileSync(new URL("../src/i18n/messages/it/calendario.json", import.meta.url), "utf8"))
  .legend
const enLegend = JSON.parse(readFileSync(new URL("../src/i18n/messages/en/calendario.json", import.meta.url), "utf8"))
  .legend

test("November 3–6 show both exams and lessons", () => {
  const mixedDays = days.filter(({ fill, tail }) => fill === "exam" && tail === "lesson")
  assert.deepEqual(
    mixedDays.map(({ iso }) => iso),
    ["2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06"]
  )
})

test("September 10 includes exams and September 11 only has other activities", () => {
  const lastTwoDays = days.slice(-2).map(({ iso, fill, tail }) => ({ iso, fill, tail }))
  assert.deepEqual(lastTwoDays, [
    { iso: "2027-09-10", fill: "exam", tail: "activity" },
    { iso: "2027-09-11", fill: "activity", tail: undefined },
  ])
})

test("coloured days expose localized IT and EN categories while regular lesson days stay clean", () => {
  const localize = (iso, legend) => dayCategories(dayByIso.get(iso)).map((key) => legend[key])

  // Regular uncoloured lesson day
  assert.deepEqual(localize("2026-09-15", itLegend), [])
  assert.deepEqual(localize("2026-09-15", enLegend), [])

  // Single-category coloured days
  assert.deepEqual(localize("2027-01-11", itLegend), ["Esami"])
  assert.deepEqual(localize("2027-01-11", enLegend), ["Exams"])
  assert.deepEqual(localize("2026-10-29", itLegend), ["Prove in itinere"])
  assert.deepEqual(localize("2026-10-29", enLegend), ["Midterms"])
  assert.deepEqual(localize("2026-12-24", itLegend), ["Vacanze"])
  assert.deepEqual(localize("2026-12-24", enLegend), ["Holidays"])
  assert.deepEqual(localize("2026-12-25", itLegend), ["Festività"])
  assert.deepEqual(localize("2026-12-25", enLegend), ["Public holiday"])
  assert.deepEqual(localize("2027-07-26", itLegend), ["Eventuali orali esami di profitto"])
  assert.deepEqual(localize("2027-07-26", enLegend), ["Possible oral exams"])
  assert.deepEqual(localize("2026-09-29", itLegend), ["Lauree 1° livello"])
  assert.deepEqual(localize("2026-09-29", enLegend), ["Bachelor’s graduations"])
  assert.deepEqual(localize("2026-10-20", itLegend), ["Lauree magistrali"])
  assert.deepEqual(localize("2026-10-20", enLegend), ["Master’s graduations"])
  assert.deepEqual(localize("2027-09-11", itLegend), ["Altre attività"])
  assert.deepEqual(localize("2027-09-11", enLegend), ["Other activities"])

  // Mixed two-colour days
  assert.deepEqual(localize("2026-11-03", itLegend), ["Esami", "Lezione"])
  assert.deepEqual(localize("2026-11-03", enLegend), ["Exams", "Lesson"])
  assert.deepEqual(localize("2027-09-10", itLegend), ["Esami", "Altre attività"])
  assert.deepEqual(localize("2027-09-10", enLegend), ["Exams", "Other activities"])

  // Every coloured category across the full academic year resolves in both locales
  for (const day of days) {
    for (const key of dayCategories(day)) {
      assert.ok(itLegend[key], `missing IT legend key: ${key}`)
      assert.ok(enLegend[key], `missing EN legend key: ${key}`)
    }
  }
})
