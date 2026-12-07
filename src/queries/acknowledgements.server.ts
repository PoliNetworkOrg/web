import { trpc } from "@/lib/backend.server"
import { backendRequest } from "@/queries/backend-request.server"

export function getAcknowledgements() {
  return backendRequest("acknowledgements", () => trpc.web.acknowledgements.getAll.query())
}
