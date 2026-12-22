import type { AriaRole, ReactNode } from "react"
import { FiInbox } from "react-icons/fi"
import { GradientIcon, type GradientIconType } from "@/components/gradient-icon"
import { cn } from "@/lib/utils"

type EmptyStateProps = {
  /** What is missing: a search glass for a search with no match, a calendar for no events… */
  icon?: GradientIconType
  children: ReactNode
  /** The one thing the reader can do about it, such as clearing the search */
  action?: ReactNode
  role?: AriaRole
  className?: string
}

/**
 * Shown in place of a list with nothing to show: a soft glass panel with the icon of what is missing, in the same white
 * tile as the team cards' icons, the message, and the action that fixes it when there is one.
 */
export function EmptyState({ icon = FiInbox, children, action, role, className }: EmptyStateProps) {
  return (
    <div
      role={role}
      className={cn(
        "flex animate-content-enter flex-col items-center gap-4 rounded-rectangles border border-white/60 bg-white/35 px-6 py-10 text-center sm:py-12 dark:border-white/15 dark:bg-white/5",
        className
      )}
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-rectangles bg-white/70 sm:size-14 dark:bg-white/10">
        <GradientIcon icon={icon} className="size-6" />
      </span>
      <div className="typo-body-large max-w-120 text-pretty text-text-secondary">{children}</div>
      {action}
    </div>
  )
}
