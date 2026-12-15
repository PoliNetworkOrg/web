import { callBackend } from "@/lib/backend.server"
import { acknowledgementsSchema } from "./acknowledgements.contract"

/**
 * The thanks page's projects, or `null` when the backend could not be reached: the page then says so.
 *
 * `@polinetwork/backend` declares `web.acknowledgements.list` since 14.x (the website still pins ^11.1.0). Keep this
 * untyped call until the backend serving the site has the procedure deployed; then bump the package, call
 * `trpc.web.acknowledgements.list.query()` and keep parsing the answer with `acknowledgementsSchema`.
 */
export async function getAcknowledgements() {
  try {
    return acknowledgementsSchema.parse(await callBackend("web.acknowledgements.list"))
  } catch (error) {
    console.error("Failed to fetch acknowledgements", error)
    return null
  }
}
