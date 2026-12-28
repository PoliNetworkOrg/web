import { trpc } from "@/lib/backend.server"
import { backendRequest } from "@/queries/backend-request.server"

export function getAllFaqs() {
  return backendRequest("FAQs", () => trpc.web.faqs.getAllFaqs.query())
}
