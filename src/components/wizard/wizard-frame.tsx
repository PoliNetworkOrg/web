import { useParams } from "@tanstack/react-router"
import { type ReactNode, useLayoutEffect, useRef, useState } from "react"
import { Glass } from "@/components/glass"
import { CONTENT_END, PAGE_HERO_TOP } from "@/components/layout/page"

/**
 * The wizard's card, rendered by the layout of the flow (school → level → course) so it stays mounted while the user
 * moves between steps: it doesn't flash with the page, and when a step is taller or shorter it grows or shrinks
 * smoothly instead of jumping. Pages `depth` or more steps into the flow are left out of the card.
 */
export function WizardFrame({ depth, children }: { depth: number; children: ReactNode }) {
  // Each step adds a parameter to the route: the school, then the level, then the course
  const framed = useParams({ strict: false, select: (params) => Object.keys(params).length }) < depth
  const contentRef = useRef<HTMLDivElement>(null)
  // Unset until measured: the server and the first paint use the content's natural height
  const [height, setHeight] = useState<number>()

  // Re-run when the card comes back: its content is a new element then
  useLayoutEffect(() => {
    const content = contentRef.current
    if (!framed || !content) return
    const observer = new ResizeObserver(() => setHeight(content.offsetHeight))
    observer.observe(content)
    return () => observer.disconnect()
  }, [framed])

  if (!framed) return children

  return (
    // Followed by the footer like any content page, so the same space before it (`CONTENT_END`)
    <main
      className={`${PAGE_HERO_TOP} ${CONTENT_END} flex min-h-svh w-full min-w-0 flex-col items-center pr-[max(1.5rem,env(safe-area-inset-right))] pl-[max(1.5rem,env(safe-area-inset-left))]`}
    >
      {/* Anchored to the top, not centred: centred, it would also move while changing height */}
      <Glass
        frosted
        className="mx-auto w-full max-w-7xl border-0 bg-transparent p-0 backdrop-blur-none md:rounded-rectangles md:border md:border-edge/50 md:bg-background-blur md:backdrop-blur-md"
      >
        {/* The animated box clips the new step while it grows to its height */}
        <div
          className="overflow-hidden transition-[height] duration-(--motion-move) ease-(--ease-ui-move) motion-reduce:transition-none"
          style={{ height }}
        >
          <div
            ref={contentRef}
            className="relative flex min-h-146 flex-col gap-10 md:min-h-157 md:gap-15 md:px-10 md:py-12.5 lg:px-25"
          >
            {children}
          </div>
        </div>
      </Glass>
    </main>
  )
}
