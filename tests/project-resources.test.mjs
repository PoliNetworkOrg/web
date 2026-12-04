import assert from "node:assert/strict"
import test from "node:test"

import { getProjectResources } from "../src/components/projects/resources.ts"

const project = { id: 1, title: "PoliAule", link: null }

test("a project's page shows its resources from the backend, in their order", () => {
  const resources = [
    { id: 7, kind: "android", url: "https://play.google.com/store/apps/details?id=org.polinetwork.aule" },
    { id: 3, kind: "telegram", url: "https://t.me/PoliAuleBot" },
  ]
  assert.deepEqual(getProjectResources({ ...project, link: "https://aule.polinetwork.org", resources }), [
    { key: "7", kind: "android", href: "https://play.google.com/store/apps/details?id=org.polinetwork.aule" },
    { key: "3", kind: "telegram", href: "https://t.me/PoliAuleBot" },
  ])
})

test("each resource keeps its own key and an absolute address", () => {
  const resources = [
    { id: 1, kind: "windows", url: "https://example.org/setup.exe" },
    { id: 2, kind: "windows", url: "https://example.org/setup.exe" },
    { id: 3, kind: "linux", url: "https:downloads.example.org/app" },
    { id: 4, kind: "web", url: "HTTPS://Example.org" },
  ]
  assert.deepEqual(getProjectResources({ ...project, resources }), [
    { key: "1", kind: "windows", href: "https://example.org/setup.exe" },
    { key: "2", kind: "windows", href: "https://example.org/setup.exe" },
    { key: "3", kind: "linux", href: "https://downloads.example.org/app" },
    { key: "4", kind: "web", href: "https://example.org/" },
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
    const expected = [{ key: "link", kind, href: link }]
    assert.deepEqual(getProjectResources({ ...project, link, resources: [] }), expected, link)
    assert.deepEqual(getProjectResources({ ...project, link }), expected, `${link} from the list`)
  }
  assert.deepEqual(getProjectResources({ ...project, resources: [] }), [])
})
