import { cn } from "@/lib/utils"

/** A short status next to a title, e.g. "Coming soon" on a feature that isn't live yet. */
export function Badge({ children, className }: { children: string; className?: string }) {
  return (
    <span
      className={cn(
        "typo-label-medium inline-flex shrink-0 items-center rounded-full border border-white/60 bg-blue-tertiary px-3 py-1 text-text-accent-lightbg",
        className
      )}
    >
      {children}
    </span>
  )
}
