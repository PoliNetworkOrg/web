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
    { kind: "android", href: "https://play.google.com/store/apps/details?id=org.polinetwork.aule" },
    { kind: "telegram", href: "https://t.me/PoliAuleBot" },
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
    assert.deepEqual(getProjectResources({ ...project, link, resources: [] }), [{ kind, href: link }], link)
    assert.deepEqual(getProjectResources({ ...project, link }), [{ kind, href: link }], `${link} from the list`)
  }
  assert.deepEqual(getProjectResources({ ...project, resources: [] }), [])
})
