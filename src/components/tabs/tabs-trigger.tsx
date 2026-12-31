import * as TabsPrimitive from "@radix-ui/react-tabs"
import type * as React from "react"
import { useLayoutEffect, useRef } from "react"
import { CardHoverBackground } from "@/components/card-icon/hover-background"

import { cn } from "@/lib/utils"
import { EASE_SPRING, SCENE_MS } from "@/utils/motion"
import { useTabsState } from "./tabs"

const REDUCE = "(prefers-reduced-motion: reduce)"
// Share of the tab the sliding fill must cover before the label turns dark
const COVERED = 0.6

/**
 * The active tab's fill. Mounted in the new tab, it starts drawn over the previous one and slides into place (FLIP,
 * on the compositor: only `transform` moves).
 */
function ActivePill({ pill }: { pill: React.RefObject<DOMRect | null> }) {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const to = el.getBoundingClientRect()
    const from = pill.current
    pill.current = to
    if (!from || !to.width || !to.height || matchMedia(REDUCE).matches) return
    const dx = from.left - to.left
    const dy = from.top - to.top
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return
    // The label turns dark only once the fill covers most of the tab: before, it would be dark on the dark theme's
    // glass. Measured on each frame, since the tab list may scroll while the fill slides
    const tab = el.parentElement
    if (!tab) return
    tab.setAttribute("data-sliding", "")
    const slide = el.animate(
      [
        {
          transform: `translate(${dx}px, ${dy}px) scale(${from.width / to.width}, ${from.height / to.height})`,
        },
        { transform: "none" },
      ],
      // A soft spring: slight overshoot, then settles
      { duration: SCENE_MS, easing: EASE_SPRING }
    )
    // No cleanup stops it: once the tab is inactive the flag changes nothing, and it always ends with the slide
    const watch = () => {
      const fill = el.getBoundingClientRect()
      const box = tab.getBoundingClientRect()
      const x = Math.min(fill.right, box.right) - Math.max(fill.left, box.left)
      const y = Math.min(fill.bottom, box.bottom) - Math.max(fill.top, box.top)
      const covered = x > 0 && y > 0 && x * y >= COVERED * box.width * box.height
      if (covered || slide.playState !== "running") tab.removeAttribute("data-sliding")
      else requestAnimationFrame(watch)
    }
    requestAnimationFrame(watch)
  }, [pill])
  // Leaving: the next pill reads where this one ended, mid-slide too
  useLayoutEffect(
    () => () => {
      if (ref.current) pill.current = ref.current.getBoundingClientRect()
    },
    [pill]
  )
  return <span ref={ref} aria-hidden className="-z-10 absolute inset-0 origin-top-left rounded-xl bg-blue-tertiary" />
}

export function TabsTrigger({ className, children, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  const tabs = useTabsState()
  const active = tabs?.value === props.value

  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "press-feedback typo-label-large group/tab relative isolate flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-transparent px-3 py-1.5",
        "outline-none focus-visible:ring-2 focus-visible:ring-blue-secondary focus-visible:ring-inset",
        // Without the shared state (outside `Tabs`) the active tab keeps a static fill
        !tabs && "data-[state=active]:bg-blue-tertiary",
        className
      )}
      {...props}
    >
      {/* The active fill slides from the previous tab to the new one */}
      {active && tabs && <ActivePill pill={tabs.pill} />}
      <CardHoverBackground className="rounded-xl group-hover/tab:opacity-100 group-focus-visible/tab:opacity-100 group-data-[state=active]/tab:hidden" />
      {/* The fill is the same light blue in both themes, so the text on it stays dark */}
      <span className="relative z-10 flex items-center gap-1.5 group-data-[state=active]/tab:text-text-accent-lightbg group-data-[sliding]/tab:text-inherit! motion-safe:transition-colors">
        {children}
      </span>
    </TabsPrimitive.Trigger>
  )
}
