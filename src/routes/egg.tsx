import { createFileRoute, notFound } from "@tanstack/react-router"
import { ForgottenManRoom } from "@/components/easter-egg/room"
import { hasRoomTicket } from "@/components/easter-egg/storage"
import { translate } from "@/i18n"
import { pageMeta } from "@/lib/seo"

export const Route = createFileRoute("/egg")({
  loader: {
    // Recheck the ticket before rendering, even when browser history revisits a cached match.
    staleReloadMode: "blocking",
    handler: () => {
      if (import.meta.env.SSR || !hasRoomTicket()) throw notFound()
    },
  },
  shouldReload: true,
  head: ({ match }) => ({
    meta: [
      ...pageMeta({ title: translate(match.context, "easterEgg")("title") }),
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ForgottenManRoom,
})
