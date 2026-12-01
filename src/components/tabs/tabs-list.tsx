import * as TabsPrimitive from "@radix-ui/react-tabs"
import type * as React from "react"
import { useEffect, useRef, useState } from "react"
import { FiChevronLeft, FiChevronRight } from "react-icons/fi"

import { cn } from "@/lib/utils"
import { Glass } from "../glass"
import { useTabsState } from "./tabs"

const REDUCE = "(prefers-reduced-motion: reduce)"
/** Width of the faded edge on a side with more tabs to reveal */
const FADE = 48

function ScrollButton({ side, visible, onClick }: { side: "left" | "right"; visible: boolean; onClick: () => void }) {
  const Icon = side === "left" ? FiChevronLeft : FiChevronRight
  return (
    <button
      type="button"
      // Mouse affordance only: from the keyboard the arrow keys move between tabs and the strip follows the active one
      tabIndex={-1}
      aria-label={side === "left" ? "Schede precedenti" : "Schede successive"}
      aria-hidden={!visible}
      onClick={onClick}
      className={cn(
        "press-feedback -translate-y-1/2 absolute top-1/2 z-10 flex size-8 items-center justify-center rounded-full border border-white/70 bg-white/80 text-text-primary shadow-sm backdrop-blur-md transition-opacity duration-200 ease-out hover:bg-white",
        side === "left" ? "left-1.5" : "right-1.5",
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      )}
    >
      <Icon aria-hidden className="size-4" />
    </button>
  )
}

export function TabsList({ className, children, ...props }: React.ComponentProps<typeof TabsPrimitive.List>) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const value = useTabsState()?.value
  // Whether there are hidden tabs on each side: drives the edge fades and the arrows
  const [more, setMore] = useState({ left: false, right: false })

  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return
    const sync = () => {
      const max = scroller.scrollWidth - scroller.clientWidth
      // 1px of slack: fractional widths leave the end a hair short of `max`
      const left = scroller.scrollLeft > 1
      const right = scroller.scrollLeft < max - 1
      setMore((prev) => (prev.left === left && prev.right === right ? prev : { left, right }))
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
  // moving only the strip and not the page
  useEffect(() => {
    const scroller = scrollerRef.current
    const active = scroller?.querySelector<HTMLElement>('[role="tab"][data-state="active"]')
    if (!scroller || !active) return
    const tab = active.getBoundingClientRect()
    const viewport = scroller.getBoundingClientRect()
    if (tab.left < viewport.left + FADE) scroller.scrollLeft -= viewport.left + FADE - tab.left
    else if (tab.right > viewport.right - FADE) scroller.scrollLeft += tab.right - (viewport.right - FADE)
  }, [value])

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
          "relative w-full min-w-0 max-w-full overflow-hidden rounded-3xl border-white/50 bg-background-blur px-0 py-2.5 text-card-foreground sm:w-fit",
          className
        )}
      >
        <div
          ref={scrollerRef}
          style={{ maskImage: fade, WebkitMaskImage: fade }}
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
        <ScrollButton side="left" visible={more.left} onClick={() => page(-1)} />
        <ScrollButton side="right" visible={more.right} onClick={() => page(1)} />
      </Glass>
    </div>
  )
}
