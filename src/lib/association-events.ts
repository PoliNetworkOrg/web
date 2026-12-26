import { z } from "zod"
import type { ApiOutput } from "@/types"

export type UpcomingEvent = ApiOutput["web"]["associations"]["getUpcomingEvents"][number]

const httpUrl = z.url().refine((url) => /^https?:\/\//i.test(url))
const dateTime = z.iso.datetime({ offset: true })

/** What the backend types as plain strings, but the calendar needs as dates it can place and links safe to follow */
const renderableEvent = z.object({
  startsAt: dateTime,
  endsAt: dateTime.nullable(),
  link: httpUrl.nullable(),
  poster: httpUrl.nullable(),
})

/** Checks the backend's upcoming events one by one: a malformed entry is dropped, never the whole calendar. */
export function renderableEvents(events: UpcomingEvent[]): UpcomingEvent[] {
  return events.filter((event) => {
    const result = renderableEvent.safeParse(event)
    if (!result.success) console.error("Ignoring invalid association event", result.error.message)
    return result.success
  })
}
