import * as AccordionPrimitive from "@radix-ui/react-accordion"
import type * as React from "react"
import { AccordionHoverBackground } from "@/components/accordion-list/hover-background"
import { Glass } from "@/components/glass"
import { cn } from "@/lib/utils"

export function AccordionItem({
  className,
  rootClassName,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Item> & {
  /** Classes for the item itself; `className` styles the card inside it */
  rootClassName?: string
}) {
  return (
    <AccordionPrimitive.Item data-slot="accordion-item" className={cn("overflow-hidden", rootClassName)} {...props}>
      {/* No backdrop blur: a list of blurred cards over the moving background was re-blurred on every frame, which made
          opening, hovering and scrolling stutter. A denser fill keeps the glass look over the (already blurred) shapes */}
      <Glass
        className={cn(
          "group/accordion relative overflow-hidden rounded-3xl border-edge/50 bg-surface/55 p-0 text-card-foreground backdrop-blur-none",
          className
        )}
      >
        <AccordionHoverBackground />
        {children}
      </Glass>
    </AccordionPrimitive.Item>
  )
}
