import { useRouter, useRouterState } from "@tanstack/react-router"
import { useEffect, useRef } from "react"
import { FORGOTTEN_MAN_PATH, getCategory } from "./constants"
import { revokeRoomTicket, rollForgottenMan } from "./storage"
import type { NavCategory } from "./types"

/** Ad ogni passaggio tra home e gruppi c'è una piccola probabilità di finire nella stanza del Forgotten Man. */
export function ForgottenManTrigger() {
  const location = useRouterState({ select: (state) => state.resolvedLocation })
  const router = useRouter()
  const lastCategoryRef = useRef<NavCategory | null>(null)

  useEffect(() => {
    if (!location) return
    const { pathname, href } = location
    if (pathname !== FORGOTTEN_MAN_PATH) revokeRoomTicket()

    const category = getCategory(pathname)
    const lastCategory = lastCategoryRef.current
    lastCategoryRef.current = category === "other" ? null : category

    if (category === "other" || !lastCategory || lastCategory === category) return
    // la stanza prende il posto della pagina appena aperta, anche nella cronologia
    if (rollForgottenMan(href)) void router.navigate({ to: FORGOTTEN_MAN_PATH, replace: true })
  }, [location, router])

  return null
}
