import assert from "node:assert/strict"
import test from "node:test"

import { getProjectResources, resourceTitle } from "../src/components/projects/resources.ts"

const project = { id: 1, title: "PoliAule", link: null }

test("a project's page shows its resources from the backend, in their order", () => {
  const resources = [
    { id: 7, kind: "android", labelIt: null, labelEn: null, url: "https://play.google.com/store/apps/details?id=org.polinetwork.aule" },
    { id: 3, kind: "telegram", labelIt: null, labelEn: null, url: "https://t.me/PoliAuleBot" },
  ]
  assert.deepEqual(getProjectResources({ ...project, link: "https://aule.polinetwork.org", resources }, "it"), [
    { key: "7", kind: "android", label: null, href: "https://play.google.com/store/apps/details?id=org.polinetwork.aule" },
    { key: "3", kind: "telegram", label: null, href: "https://t.me/PoliAuleBot" },
  ])
})

test("each resource keeps its own key, its label in English (else the Italian one) and an absolute address", () => {
  const resources = [
    { id: 1, kind: "windows", labelIt: "x64", labelEn: null, url: "https://example.org/setup.exe" },
    { id: 2, kind: "windows", labelIt: "ARM64, nuovi portatili", labelEn: "ARM64, newer laptops", url: "https://example.org/setup.exe" },
    { id: 3, kind: "linux", labelIt: null, labelEn: null, url: "https:downloads.example.org/app" },
    { id: 4, kind: "web", labelIt: null, labelEn: null, url: "HTTPS://Example.org" },
  ]
  assert.deepEqual(getProjectResources({ ...project, resources }, "en"), [
    { key: "1", kind: "windows", label: "x64", href: "https://example.org/setup.exe" },
    { key: "2", kind: "windows", label: "ARM64, newer laptops", href: "https://example.org/setup.exe" },
    { key: "3", kind: "linux", label: null, href: "https://downloads.example.org/app" },
    { key: "4", kind: "web", label: null, href: "https://example.org/" },
  ])
})

test("without resources, the project's link stands in, classified by its host", () => {
  const cases = [
    ["https://github.com/PoliNetworkOrg/aule", "source"],
    ["https://gitlab.com/polinetwork/aule", "source"],
    ["https://t.me/PoliAuleBot", "telegram"],
    ["https://aule.polinetwork.org", "web"],
  ]
  for (const [link, kind] of cases) {
    const expected = [{ key: "link", kind, label: null, href: link }]
    assert.deepEqual(getProjectResources({ ...project, link, resources: [] }, "it"), expected, link)
    assert.deepEqual(getProjectResources({ ...project, link }, "it"), expected, `${link} from the list`)
  }
  assert.deepEqual(getProjectResources({ ...project, resources: [] }, "it"), [])
})

test("a resource whose address isn't http(s) is left out, and the link stands in when none is left", () => {
  const resources = [
    { id: 1, kind: "web", labelIt: null, labelEn: null, url: "javascript:alert(1)" },
    { id: 2, kind: "linux", labelIt: null, labelEn: null, url: "not a url" },
  ]
  assert.deepEqual(getProjectResources({ ...project, resources }, "it"), [])
  assert.deepEqual(getProjectResources({ ...project, link: "https://aule.polinetwork.org", resources }, "it"), [
    { key: "link", kind: "web", label: null, href: "https://aule.polinetwork.org" },
  ])
  const valid = { id: 3, kind: "android", labelIt: null, labelEn: null, url: "https://example.org/app.apk" }
  assert.deepEqual(getProjectResources({ ...project, resources: [...resources, valid] }, "it"), [
    { key: "3", kind: "android", label: null, href: "https://example.org/app.apk" },
  ])
})

test("two downloads for the same platform are told apart by their labels", () => {
  const resource = (label) => ({ key: "1", kind: "windows", label, href: "https://example.org/setup.exe" })
  assert.equal(resourceTitle("Windows", resource("ARM64")), "Windows · ARM64")
  assert.equal(resourceTitle("Windows", resource(null)), "Windows")
})

test("the Italian page shows the Italian label", () => {
  const resources = [
    { id: 1, kind: "windows", labelIt: "ARM64, nuovi portatili", labelEn: "ARM64, newer laptops", url: "https://example.org/a.exe" },
  ]
  assert.equal(getProjectResources({ ...project, resources }, "it")[0].label, "ARM64, nuovi portatili")
})

test("a label set in one language only shows on both pages", () => {
  const resources = [
    { id: 1, kind: "windows", labelIt: null, labelEn: "ARM64", url: "https://example.org/a.exe" },
    { id: 2, kind: "windows", labelIt: "x64", labelEn: "", url: "https://example.org/b.exe" },
    { id: 3, kind: "linux", labelIt: "", labelEn: "", url: "https://example.org/c" },
  ]
  for (const locale of ["it", "en"]) {
    const labels = getProjectResources({ ...project, resources }, locale).map((resource) => resource.label)
    assert.deepEqual(labels, ["ARM64", "x64", null], locale)
  }
})
