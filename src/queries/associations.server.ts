import { trpc } from "@/lib/backend.server"
import { backendRequest } from "@/queries/backend-request.server"

export function getAllAssociations() {
  return backendRequest("associations", () => trpc.web.associations.getAllAssociations.query())
}
