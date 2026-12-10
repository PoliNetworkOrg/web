import { z } from "zod"

const named = z.object({ slug: z.string(), nameIt: z.string().min(1), nameEn: z.string() })
const httpUrl = z.url().refine((url) => /^https?:\/\//i.test(url))

export const upcomingEventSchema = z.object({
  id: z.string().min(1),
  /** A cancelled event stays listed, marked as such, until it would have ended. */
  status: z.enum(["approved", "cancelled"]),
  /** The association's public ID; null for one of PoliNetwork's own events, which `associationName` names. */
  associationId: z.number().nullable(),
  associationName: z.string().min(1),
  /** Other associations organising it, by the same public ID as the listing. */
  coOrganizers: z.array(z.object({ id: z.number(), name: z.string().min(1) })).default([]),
  title: z.string().min(1),
  descriptionIt: z.string(),
  descriptionEn: z.string(),
  startsAt: z.iso.datetime({ offset: true }),
  endsAt: z.iso.datetime({ offset: true }).nullable(),
  online: z.boolean(),
  venue: z.string(),
  campus: named.nullable(),
  link: httpUrl.nullable(),
  poster: httpUrl.nullable(),
})
export type UpcomingEvent = z.infer<typeof upcomingEventSchema>

/**
 * Validates the backend's upcoming events one by one: a malformed entry is dropped, never the whole calendar, and
 * anything that is not a list (an older backend without the procedure) means no events.
 */
export function parseUpcomingEvents(value: unknown): UpcomingEvent[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((entry) => {
    const result = upcomingEventSchema.safeParse(entry)
    if (!result.success) console.error("Ignoring invalid association event", result.error.message)
    return result.success ? [result.data] : []
  })
}
