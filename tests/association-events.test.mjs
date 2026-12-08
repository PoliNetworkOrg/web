import assert from "node:assert/strict"
import test from "node:test"

import { parseUpcomingEvents } from "../src/lib/association-events.ts"

const event = {
  id: "00000000-0000-4000-8000-000000000001",
  associationId: 3,
  associationName: "Associazione Alfa",
  title: "Torneo di scacchi",
  descriptionIt: "Aperto a tutti",
  descriptionEn: "Open to all",
  startsAt: "2026-12-03T17:30:00.000Z",
  endsAt: null,
  online: false,
  venue: "Aula studio",
  campus: { slug: "leonardo", nameIt: "Milano Leonardo", nameEn: "Milan Leonardo" },
  link: "https://example.org",
  poster: null,
}

void test("an older backend without events, or an error, yields no events", () => {
  assert.deepEqual(parseUpcomingEvents(undefined), [])
  assert.deepEqual(parseUpcomingEvents({ error: "NOT_FOUND" }), [])
})

void test("malformed events are dropped one by one", () => {
  const events = parseUpcomingEvents([event, { ...event, id: "x", startsAt: "soon" }, { ...event, link: "javascript:x" }])
  assert.deepEqual(
    events.map((e) => e.id),
    [event.id]
  )
})

void test("events from an older backend read as approved, without co-organizers", () => {
  const [parsed] = parseUpcomingEvents([event])
  assert.equal(parsed.status, "approved")
  assert.deepEqual(parsed.coOrganizers, [])
})

void test("cancelled events, co-organizers and free-text venues without a campus are kept", () => {
  const coOrganizers = [{ id: 4, name: "Associazione Beta" }]
  const [parsed] = parseUpcomingEvents([{ ...event, status: "cancelled", campus: null, coOrganizers }])
  assert.equal(parsed.status, "cancelled")
  assert.equal(parsed.campus, null)
  assert.deepEqual(parsed.coOrganizers, coOrganizers)
  assert.deepEqual(parseUpcomingEvents([{ ...event, status: "draft" }]), [])
})
