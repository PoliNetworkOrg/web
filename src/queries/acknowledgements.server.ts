import { trpc } from "@/lib/backend.server"

/** The thanks page's projects, or `null` when the backend could not be reached: the page then says so. */
export async function getAcknowledgements() {
  try {
    return await trpc.web.acknowledgements.list.query()
  } catch (error) {
    console.error("Failed to fetch acknowledgements", error)
    return null
  }
}
