import { cn } from "@/lib/utils"

/**
 * The tile of the site's timelines (/storia, "Il tuo percorso" on /noi, Unisciti's membership steps): a symbol or a
 * number in blue. When the line arrives (`FillLine` marks the list's items) the blue pours in from its side, and out
 * again on the way back up: see `styles/timeline.css`. A line that arrives from the left needs `timeline-tile-across`.
 */
export function TimelineTile({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      {...props}
      className={cn(
        "timeline-tile dark:icon-tile flex shrink-0 items-center justify-center rounded-[23.5%] bg-background-blur text-blue-secondary",
        className
      )}
    />
  )
}
