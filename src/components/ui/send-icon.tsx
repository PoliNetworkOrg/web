import { FiSend } from "react-icons/fi"
import { cn } from "@/lib/utils"

/** The paper plane of a button that sends something: while it is on its way the plane flies off, and round again */
export function SendIcon({ sending }: { sending: boolean }) {
  return (
    <span aria-hidden className="flex shrink-0 overflow-hidden">
      <FiSend className={cn(sending && "animate-sending")} />
    </span>
  )
}
