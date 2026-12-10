import * as TabsPrimitive from "@radix-ui/react-tabs"
import type * as React from "react"
import { useEffect, useRef, useState } from "react"
import { FiChevronLeft, FiChevronRight } from "react-icons/fi"
import { useTranslations } from "use-intl"

import { cn } from "@/lib/utils"
import { Glass } from "../glass"
import { useTabsState } from "./tabs"

const REDUCE = "(prefers-reduced-motion: reduce)"
/** Width of the faded edge on a side with more tabs to reveal */
const FADE = 24

/**
 * Beside the strip, not over it: dimmed and inert once that side has nothing left to reveal. Not on phones, where the
 * strip is swiped and its faded edges are enough to show there is more
 */
function ScrollButton({ side, enabled, onClick }: { side: "left" | "right"; enabled: boolean; onClick: () => void }) {
  const t = useTranslations("common.tabs")
  const Icon = side === "left" ? FiChevronLeft : FiChevronRight
  return (
    <button
      type="button"
      // Mouse affordance only: from the keyboard the arrow keys move between tabs and the strip follows the active one
      tabIndex={-1}
      aria-label={side === "left" ? t("previous") : t("next")}
      disabled={!enabled}
      onClick={onClick}
      className={cn(
        "press-feedback flex size-8 shrink-0 items-center justify-center rounded-full border border-edge/70 bg-surface/80 text-text-primary shadow-sm transition-opacity duration-200 ease-out hover:bg-surface max-sm:hidden",
        "disabled:pointer-events-none disabled:opacity-30"
      )}
    >
      <Icon aria-hidden className="size-4" />
    </button>
  )
}

export function TabsList({ className, children, ...props }: React.ComponentProps<typeof TabsPrimitive.List>) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const value = useTabsState()?.value
  // Whether the tabs overflow, and whether there are hidden tabs on each side: drives the arrows and the edge fades
  const [more, setMore] = useState({ overflow: false, left: false, right: false })

  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return
    const sync = () => {
      const max = scroller.scrollWidth - scroller.clientWidth
      // 1px of slack: fractional widths leave the end a hair short of `max`
      const overflow = max > 1
      const left = overflow && scroller.scrollLeft > 1
      const right = overflow && scroller.scrollLeft < max - 1
      setMore((prev) =>
        prev.overflow === overflow && prev.left === left && prev.right === right ? prev : { overflow, left, right }
      )
    }
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(scroller)
    if (scroller.firstElementChild) observer.observe(scroller.firstElementChild)
    scroller.addEventListener("scroll", sync, { passive: true })
    return () => {
      observer.disconnect()
      scroller.removeEventListener("scroll", sync)
    }
  }, [])

  // On phones the strip scrolls: bring the selected tab into view (e.g. the latest board on /storia),
  // moving only the strip and not the page. Again once the arrows mount, since they narrow the strip
  useEffect(() => {
    const scroller = scrollerRef.current
    const active = scroller?.querySelector<HTMLElement>('[role="tab"][data-state="active"]')
    if (!scroller || !active) return
    const tab = active.getBoundingClientRect()
    const viewport = scroller.getBoundingClientRect()
    if (tab.left < viewport.left + FADE) scroller.scrollLeft -= viewport.left + FADE - tab.left
    else if (tab.right > viewport.right - FADE) scroller.scrollLeft += tab.right - (viewport.right - FADE)
  }, [value, more.overflow])

  const page = (direction: -1 | 1) => {
    const scroller = scrollerRef.current
    if (!scroller) return
    scroller.scrollBy({
      left: direction * scroller.clientWidth * 0.7,
      behavior: matchMedia(REDUCE).matches ? "auto" : "smooth",
    })
  }

  const fade = `linear-gradient(to right, ${more.left ? `transparent, black ${FADE}px` : "black, black"}, ${
    more.right ? `black calc(100% - ${FADE}px), transparent` : "black, black"
  })`

  return (
    <div className="flex w-full min-w-0 justify-center">
      <Glass
        className={cn(
          "flex w-full min-w-0 max-w-full items-center gap-1 overflow-hidden rounded-3xl border-edge/50 bg-background-blur px-0 py-2.5 text-card-foreground sm:w-fit",
          more.overflow && "sm:px-2",
          className
        )}
      >
        {more.overflow && <ScrollButton side="left" enabled={more.left} onClick={() => page(-1)} />}
        <div
          ref={scrollerRef}
          // On phones the strip is as it was before the arrows: both edges always faded, the tabs inset from them
          style={{ "--tabs-fade": fade } as React.CSSProperties}
          className="min-w-0 flex-1 overflow-x-auto overscroll-x-contain [mask-image:linear-gradient(to_right,transparent,black_28px,black_calc(100%-28px),transparent)] [scrollbar-width:none] sm:[mask-image:var(--tabs-fade)] [&::-webkit-scrollbar]:hidden"
        >
          <TabsPrimitive.List
            data-slot="tabs-list"
            className="flex min-w-max items-center gap-2 px-2.5 max-sm:px-10"
            {...props}
          >
            {children}
          </TabsPrimitive.List>
        </div>
        {more.overflow && <ScrollButton side="right" enabled={more.right} onClick={() => page(1)} />}
      </Glass>
    </div>
  )
}
