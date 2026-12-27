import assert from "node:assert/strict"
import test from "node:test"
import { isReturn, pageTransition, titleOf } from "../src/utils/page-transition.ts"

const at = (pathname, index = 0) => ({ pathname, state: { __TSR_index: index } })

test("going back, or up to the page that holds this one, is a return", () => {
  assert.equal(isReturn(at("/team", 3), at("/noi", 2)), true, "the browser's back button")
  assert.equal(isReturn(at("/progetti/webeep-sync", 1), at("/progetti", 2)), true, "a link to all the projects")
  assert.equal(isReturn(at("/gruppi/didattica/3i/bachelor"), at("/gruppi/didattica/3i")), true, "the wizard's arrow")
  assert.equal(isReturn(at("/progetti", 1), at("/progetti/webeep-sync", 2)), false)
  assert.equal(isReturn(at("/progetti", 1), at("/", 2)), false, "the homepage holds every page: that says nothing")
  assert.equal(isReturn(at("/teamwork", 1), at("/team", 2)), false)
})

/** The few parts of a page the transition looks at */
function page(titles, { reduced = false } = {}) {
  globalThis.CSS = { escape: (text) => text }
  globalThis.matchMedia = () => ({ matches: reduced })
  globalThis.document = {
    querySelectorAll: (selector) => {
      const wanted = /="([^"]+)"/.exec(selector)?.[1]
      return titles.filter((title) => !wanted || title.of === wanted)
    },
  }
}
const title = (of, shown = true) => ({ of, style: { viewTransitionName: "" }, getClientRects: () => (shown ? [{}] : []) })
const start = (from, to) => pageTransition.types({ fromLocation: from, toLocation: to, pathChanged: from.pathname !== to.pathname })

test("the title that shows travels from the card to its page, and only that one", () => {
  const hidden = title("/progetti/poliaule", false)
  const pressed = title("/progetti/poliaule")
  const other = title("/progetti/webeep-sync")
  page([hidden, pressed, other])
  assert.deepEqual([...start(at("/progetti", 0), at("/progetti/poliaule", 1))], ["advance"])
  assert.deepEqual([hidden, pressed, other].map((element) => element.style.viewTransitionName), ["", "shared-title", ""])

  const heading = title("/progetti/poliaule")
  titleOf("/progetti/webeep-sync").ref(other)
  titleOf("/progetti/poliaule").ref(heading)
  assert.equal(heading.style.viewTransitionName, "shared-title")
  assert.equal(other.style.viewTransitionName, "")

  // A second place with the same title in the new page would make the browser drop the whole transition
  const again = title("/progetti/poliaule")
  titleOf("/progetti/poliaule").ref(again)
  assert.equal(again.style.viewTransitionName, "")
})

test("a title left over from a change of page doesn't travel in the next one", () => {
  const heading = title("/progetti/poliaule")
  heading.style.viewTransitionName = "shared-title"
  const card = title("/progetti/tol-simulator")
  page([heading, card])
  start(at("/progetti/poliaule", 1), at("/progetti/tol-simulator", 2))
  assert.equal(heading.style.viewTransitionName, "")
  assert.equal(card.style.viewTransitionName, "shared-title")
})

test("no transition for a filter, a dialog over the page, the first page or reduced motion", () => {
  page([])
  assert.equal(start(at("/documenti", 0), at("/documenti", 1)), false)
  assert.equal(start(at("/documenti", 0), at("/documenti/view/statuto", 1)), false)
  assert.equal(pageTransition.types({ toLocation: at("/"), pathChanged: true }), false)
  page([], { reduced: true })
  assert.equal(start(at("/", 0), at("/team", 1)), false)
})
