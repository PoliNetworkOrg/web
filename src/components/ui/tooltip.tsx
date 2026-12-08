import { Tooltip as TooltipPrimitive } from "radix-ui"
import { type ReactElement, type ReactNode, useRef, useState } from "react"
import { cn } from "@/lib/utils"

/**
 * A label shown on hover or focus, after a short delay. With `whenTruncated` it shows only while the trigger's text is
 * cut off, to reveal the rest of it.
 */
export function Tooltip({
  content,
  children,
  side = "bottom",
  align = "start",
  whenTruncated = false,
  className,
}: {
  content: ReactNode
  /** A single element that takes a ref, such as a heading or a button */
  children: ReactElement
  side?: "top" | "right" | "bottom" | "left"
  align?: "start" | "center" | "end"
  whenTruncated?: boolean
  className?: string
}) {
  // Typed as the default button; with `asChild` it is whatever element the trigger is
  const trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  return (
    <TooltipPrimitive.Provider delayDuration={250} skipDelayDuration={300}>
      <TooltipPrimitive.Root
        open={open}
        onOpenChange={(next) =>
          setOpen(next && (!whenTruncated || (!!trigger.current && isTruncated(trigger.current))))
        }
      >
        <TooltipPrimitive.Trigger ref={trigger} asChild>
          {children}
        </TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            side={side}
            align={align}
            sideOffset={6}
            collisionPadding={8}
            className={cn(
              "typo-body-medium z-50 max-w-[min(28rem,var(--radix-tooltip-content-available-width))] animate-popover rounded-xl bg-white/85 px-3 py-1.5 text-text-primary shadow-lg backdrop-blur-xl dark:bg-slate-900/85",
              className
            )}
          >
            {content}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  )
}

/** The trigger's own text, or its `[data-truncate]` part, overflows its box */
function isTruncated(element: HTMLElement) {
  const text = element.querySelector<HTMLElement>("[data-truncate]") ?? element
  return text.scrollWidth > text.clientWidth || text.scrollHeight > text.clientHeight
}
