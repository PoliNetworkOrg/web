import { FiCheck } from "react-icons/fi"
import { cn } from "@/lib/utils"

/** What was asked for is done: a tick that draws itself on a timeline's lit tile. The text beside it says what. */
export function DoneMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-12 shrink-0 animate-land items-center justify-center rounded-[23.5%] bg-linear-to-b from-blue-secondary to-blue-primary text-white dark:text-text-accent-lightbg",
        className
      )}
    >
      <FiCheck className="size-6 animate-tick" />
    </span>
  )
}
