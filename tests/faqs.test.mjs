import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { runInNewContext } from "node:vm"
import test from "node:test"
import { transformWithOxc } from "vite"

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

const { filterFaqCategories } = await load("../src/components/faqs/search.ts")

const categories = [
  { categoryId: 7, titleIt: "Università", faqs: [
    { faqId: 9, titleIt: "Come iscriversi?", descriptionIt: "Consulta il portale dei servizi." },
    { faqId: 3, titleIt: "Quando si paga?", descriptionIt: "La seconda rata scade a maggio." },
  ] },
  { categoryId: 2, titleIt: "Community", faqs: [
    { faqId: 1, titleIt: "Dove trovo gli appunti?", descriptionIt: "Consulta il portale del network." },
  ] },
]
const ids = (results) => Array.from(results, category => [category.categoryId, Array.from(category.faqs, faq => faq.faqId)])

test("search spans all categories and answers and preserves the dashboard order", () => {
  const result = filterFaqCategories(categories, "PORTALE consulta")
  assert.deepEqual(ids(result), [[7, [9]], [2, [1]]])
  assert.deepEqual(ids(categories), [[7, [9, 3]], [2, [1]]])
})

test("search matches questions and category names without case or accent differences", () => {
  assert.deepEqual(ids(filterFaqCategories(categories, "  UNIVERSITA  ")), [[7, [9, 3]]])
  assert.deepEqual(ids(filterFaqCategories(categories, "iscriversi")), [[7, [9]]])
  assert.deepEqual(ids(filterFaqCategories(categories, "universita maggio")), [[7, [3]]])
})

test("clearing search restores the original list; an unknown term has no results", () => {
  assert.equal(filterFaqCategories(categories, " \n "), categories)
  assert.deepEqual(ids(filterFaqCategories(categories, "nessunarisposta")), [])
  assert.deepEqual(ids(filterFaqCategories([], "portale")), [])
})

test("frozen backgrounds stay in place as an accordion grows, and adapt when the viewport width changes", async () => {
  const { measureScene } = await load("../src/components/background/measure.ts", {
    document: { readyState: "complete" },
    getComputedStyle: () => ({ getPropertyValue: () => "1000px" }),
  })
  const properties = new Map()
  const footer = { offsetTop: 2000 }
  const scene = {
    offsetWidth: 1200, offsetHeight: 3000,
    dataset: { freeze: "", page: "" },
    parentElement: { querySelector: () => footer },
    style: { setProperty: (name, value) => properties.set(name, value) },
  }
  measureScene(scene)
  footer.offsetTop = 3000
  scene.offsetHeight = 4000
  measureScene(scene)
  assert.equal(properties.get("--bg-content"), "2000px")
  assert.equal(properties.get("--bg-page"), "3000px")
  scene.offsetWidth = 600
  measureScene(scene)
  assert.equal(properties.get("--bg-content"), "3000px")
  assert.equal(properties.get("--bg-page"), "4000px")
})
