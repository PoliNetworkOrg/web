import { env } from "@/env.server"
import { parseUpcomingEvents } from "@/lib/association-events"
import { parseExtraLinks } from "@/lib/association-links"
import { trpc } from "@/lib/backend.server"

export async function getAllAssociations() {
  try {
    const associations = await trpc.web.associations.getAllAssociations.query()
    // The published SDK predates repeated platform links. Validate the additive field, with old-server fallback.
    return associations.map((association) => ({
      id: association.id,
      name: association.name,
      logo: association.logo,
      descriptionIt: association.descriptionIt,
      descriptionEn: association.descriptionEn,
      links: association.links,
      extraLinks: parseExtraLinks((association as { extraLinks?: unknown }).extraLinks),
    }))
  } catch (error) {
    console.error("Failed to fetch associations", error)
    return []
  }
}

/** The association portal of the admin dashboard, where representatives register an association or ask for access */
export function associationPortalUrl() {
  return new URL("/dashboard/associations", env.ADMIN_URL).href
}

/** The published SDK predates `getUpcomingEvents`, so the call goes through an untyped view of the same client. */
type UpcomingEventsClient = { web: { associations: { getUpcomingEvents: { query(): Promise<unknown> } } } }

/** Whether the backend answered that it has no such procedure: one released before the calendar events. */
function isMissingProcedure(error: unknown) {
  const data = (error as { data?: { code?: unknown } } | null)?.data
  return data?.code === "NOT_FOUND"
}
let warnedMissing = false

export async function getUpcomingEvents() {
  try {
    const client = trpc as unknown as UpcomingEventsClient
    const events = await client.web.associations.getUpcomingEvents.query()
    return Array.isArray(events) ? parseUpcomingEvents(events) : null
  } catch (error) {
    if (isMissingProcedure(error)) {
      // Expected until the backend with the events is deployed: say so once, not on every page view.
      if (!warnedMissing) console.warn("The backend has no association events yet (getUpcomingEvents not found)")
      warnedMissing = true
    } else console.error("Failed to fetch association events", error)
    return null
  }
}
