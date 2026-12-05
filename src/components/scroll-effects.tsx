import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

/*
  Both effects are CSS scroll-driven animations (`.scroll-progress` and `.scroll-away` in animations.css): the
  compositor moves them with the scroll itself, with no script reading the scroll position on every frame. Browsers
  without scroll timelines show the bar hidden and the hero still.
*/

/** A thin bar under the top edge that fills as the page is read */
export function ScrollProgress() {
  return (
    <div
      aria-hidden
      className="scroll-progress pointer-events-none fixed inset-x-0 top-0 z-100 h-0.75 origin-left bg-linear-to-r from-blue-secondary to-blue-primary"
    />
  )
}

/**
 * Content that drifts up and shrinks a little while the page scrolls away from it, like a hero leaving; its heading
 * fades into a blur. The rest stays opaque: the hero's search and buttons stay readable and usable until they leave
 * the screen, and an opacity on their wrapper would cut the search field's glass off from the page behind it.
 */
export function ScrollAway({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("scroll-away", className)}>{children}</div>
}
