import * as TabsPrimitive from "@radix-ui/react-tabs"
import type * as React from "react"
import { useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"
import { Glass } from "../glass"
import { useTabsState } from "./tabs"

export function TabsList({ className, children, ...props }: React.ComponentProps<typeof TabsPrimitive.List>) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const value = useTabsState()?.value
  const [scroll, setScroll] = useState({ max: 0, value: 0 })

  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return
    const sync = () => {
      const max = Math.max(0, scroller.scrollWidth - scroller.clientWidth)
      setScroll({ max, value: Math.max(0, Math.min(max, scroller.scrollLeft)) })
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

  // On phones the strip scrolls: bring the initially selected tab into view (e.g. the latest board on /storia),
  // moving only the strip and not the page
  useEffect(() => {
    const scroller = scrollerRef.current
    const active = scroller?.querySelector<HTMLElement>('[role="tab"][data-state="active"]')
    if (!scroller || !active) return
    const tab = active.getBoundingClientRect()
    const viewport = scroller.getBoundingClientRect()
    if (tab.left < viewport.left) scroller.scrollLeft -= viewport.left - tab.left + 40
    else if (tab.right > viewport.right) scroller.scrollLeft += tab.right - viewport.right + 40
  }, [value, children])

  return (
    <div className="flex w-full min-w-0 flex-col items-center gap-2">
      <Glass
        className={cn(
          "scroll-fade-x w-full min-w-0 max-w-full overflow-hidden rounded-3xl border-white/50 bg-background-blur px-0 py-2.5 text-card-foreground sm:w-fit",
          className
        )}
      >
        <div
          ref={scrollerRef}
          className="overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <TabsPrimitive.List
            data-slot="tabs-list"
            className="flex min-w-max items-center gap-2 px-2.5 max-md:px-10"
            {...props}
          >
            {children}
          </TabsPrimitive.List>
        </div>
      </Glass>
      {scroll.max > 0 && (
        <input
          type="range"
          aria-label="Scorri le schede"
          min={0}
          max={scroll.max}
          step={1}
          value={scroll.value}
          aria-valuetext={`${Math.round((scroll.value / scroll.max) * 100)}%`}
          onChange={(event) => {
            if (scrollerRef.current) scrollerRef.current.scrollLeft = Number(event.target.value)
          }}
          className="h-5 w-full max-w-80 cursor-ew-resize accent-blue-primary"
        />
      )}
    </div>
  )
}
