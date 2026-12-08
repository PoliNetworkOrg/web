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
  return new URL("/dashboard/associations", env.ADMIN_URL || "https://admin.polinetwork.org").href
}

/** The published SDK predates `getUpcomingEvents`, so the call goes through an untyped view of the same client. */
type UpcomingEventsClient = { web: { associations: { getUpcomingEvents: { query(): Promise<unknown> } } } }

export async function getUpcomingEvents() {
  try {
    // SAFETY: the shape is checked by `parseUpcomingEvents`; a backend without the procedure throws and yields [].
    const client = trpc as unknown as UpcomingEventsClient
    return parseUpcomingEvents(await client.web.associations.getUpcomingEvents.query())
  } catch (error) {
    console.error("Failed to fetch association events", error)
    return []
  }
}
