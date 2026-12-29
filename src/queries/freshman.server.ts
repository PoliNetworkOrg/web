import { trpc } from "@/lib/backend.server"
import type { FreshmanContent } from "@/queries/types"

export async function getFreshmanContent(): Promise<FreshmanContent | null> {
  try {
    const { resources, telegram, faqs } = await trpc.web.freshman.getContent.query()
    return {
      resources,
      // A linked group is shown by its short URL only, like on the groups pages; without one the card has no link
      telegram: telegram.map(({ telegramGroup, customTitle: _, ...card }) => ({
        ...card,
        href: telegramGroup ? (telegramGroup.joinUrl ?? "") : card.href,
      })),
      faqs,
    }
  } catch (error) {
    console.error("Failed to fetch freshman content", error)
    return null
  }
}
