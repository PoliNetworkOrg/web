import assert from "node:assert/strict"
import test from "node:test"

import { renderableEvents } from "../src/lib/association-events.ts"

const event = {
  id: "00000000-0000-4000-8000-000000000001",
  associationId: 3,
  associationName: "Associazione Alfa",
  coOrganizers: [],
  title: "Torneo di scacchi",
  descriptionIt: "Aperto a tutti",
  descriptionEn: "Open to all",
  status: "approved",
  startsAt: "2026-12-03T17:30:00.000Z",
  endsAt: null,
  online: false,
  venue: "Aula studio",
  campus: null,
  link: "https://example.org",
  poster: null,
}

void test("events with dates the calendar can't place, or links that aren't HTTP(S), are dropped one by one", () => {
  const quiet = console.error
  console.error = () => {}
  try {
    const events = renderableEvents([
      event,
      { ...event, id: "dates", startsAt: "soon" },
      { ...event, id: "end", endsAt: "2026-12-03" },
      { ...event, id: "link", link: "javascript:x" },
      { ...event, id: "poster", poster: "data:image/png;base64,AAAA" },
    ])
    assert.deepEqual(
      events.map((e) => e.id),
      [event.id]
    )
  } finally {
    console.error = quiet
  }
})

void test("cancelled events, PoliNetwork's own and those with a poster and an end are kept as they are", () => {
  const kept = [
    { ...event, id: "cancelled", status: "cancelled", coOrganizers: [{ id: 4, name: "Associazione Beta" }] },
    { ...event, id: "own", associationId: null, associationName: "PoliNetwork" },
    { ...event, id: "full", endsAt: "2026-12-03T20:00:00+01:00", poster: "https://example.org/poster.png" },
  ]
  assert.deepEqual(renderableEvents(kept), kept)
})
