import { env } from "@/env.server"
import { renderableEvents } from "@/lib/association-events"
import { trpc } from "@/lib/backend.server"

export async function getAllAssociations() {
  try {
    return await trpc.web.associations.getAllAssociations.query()
  } catch (error) {
    console.error("Failed to fetch associations", error)
    return []
  }
}

/** The association portal of the admin dashboard, where representatives register an association or ask for access */
export function associationPortalUrl() {
  return new URL("/dashboard/associations", env.ADMIN_URL).href
}

export async function getUpcomingEvents() {
  try {
    return renderableEvents(await trpc.web.associations.getUpcomingEvents.query())
  } catch (error) {
    console.error("Failed to fetch association events", error)
    return null
  }
}
