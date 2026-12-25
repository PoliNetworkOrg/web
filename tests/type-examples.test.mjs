import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import test from "node:test"
import { typeExamples, typingSteps } from "../src/utils/type-examples.ts"

for (const locale of ["it", "en"]) {
  test(`the ${locale} examples take less than five seconds and give the placeholder back`, async () => {
    const { search } = JSON.parse(await readFile(new URL(`../src/i18n/messages/${locale}/home.json`, import.meta.url)))
    const examples = Object.values(search.examples)
    const steps = typingSteps(examples, search.placeholder)
    // Text that moves by itself for longer would need a control to stop it (WCAG 2.2.2)
    assert.ok(steps.reduce((total, { ms }) => total + ms, 0) < 5000)
    for (const example of examples) assert.ok(steps.some(({ text }) => text === example), `${example} is shown whole`)
    assert.equal(steps.at(-1).text, search.placeholder)
  })
}

test("touching the field ends the examples at once, and they don't come back during the visit", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] })
  globalThis.document = { hidden: false, activeElement: null }
  const field = Object.assign(new EventTarget(), { placeholder: "Corso", value: "", dataset: {} })
  typeExamples(field, ["Design"], 1000)
  assert.equal(field.placeholder, "Corso")
  t.mock.timers.tick(1000)
  assert.equal(field.placeholder, "D")
  t.mock.timers.tick(40)
  assert.equal(field.placeholder, "De")
  assert.ok("examples" in field.dataset)

  field.dispatchEvent(new Event("focus"))
  assert.equal(field.placeholder, "Corso")
  assert.ok(!("examples" in field.dataset))
  t.mock.timers.tick(10_000)
  assert.equal(field.placeholder, "Corso")

  typeExamples(field, ["Design"], 0)
  t.mock.timers.tick(10_000)
  assert.equal(field.placeholder, "Corso")
})
