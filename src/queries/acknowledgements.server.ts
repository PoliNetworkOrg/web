import { callBackend } from "@/lib/backend.server"
import { acknowledgementsSchema } from "./acknowledgements.contract"

/** The thanks page's projects, or `null` when the backend could not be reached: the page then says so. */
export async function getAcknowledgements() {
  try {
    return acknowledgementsSchema.parse(await callBackend("web.acknowledgements.list"))
  } catch (error) {
    console.error("Failed to fetch acknowledgements", error)
    return null
  }
}
