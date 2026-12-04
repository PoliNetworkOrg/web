import assert from "node:assert/strict"
import test from "node:test"

const { inLocale, localized } = await import("../src/i18n/localized.ts")

void test("a backend text shows in the page's language, the Italian one standing in for a missing English one", () => {
  assert.equal(inLocale("Graduatorie", "Rankings", "it"), "Graduatorie")
  assert.equal(inLocale("Graduatorie", "Rankings", "en"), "Rankings")
  for (const english of ["", null, undefined]) assert.equal(inLocale("Graduatorie", english, "en"), "Graduatorie")
  assert.equal(inLocale(null, null, "en"), "")
  assert.equal(localized({ descriptionIt: "Ciao", descriptionEn: "" }, "description", "en"), "Ciao")
  assert.equal(localized({ descriptionIt: "Ciao", descriptionEn: "Hi" }, "description", "en"), "Hi")
})
