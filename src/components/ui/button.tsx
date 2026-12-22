import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import type * as React from "react"

import { cn } from "@/lib/utils"

const buttonSizes = {
  default: "h-9 px-4 py-2 has-[>svg]:px-3",
  sm: "h-8 gap-1.5 px-3 has-[>svg]:px-2.5 text-xs",
  lg: "h-10 px-6 has-[>svg]:px-4",
  "lg-wide": "h-10 px-10 has-[>svg]:px-7.5",
  icon: "size-9",
  "icon-sm": "size-8",
  "icon-lg": "size-10",
}

// Figma's Focused state: a 2px ring, 2px away from the button. Disabled has its own colors, so it isn't faded as well
const filled =
  "typo-label-large rounded-buttonsM disabled:opacity-100 focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2"

export type ButtonSizes = keyof typeof buttonSizes

//TODO: Varianti
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-text-primary focus-visible:ring-text-primary/50 focus-visible:ring-[3px] aria-invalid:ring-red/20 aria-invalid:border-red",
  {
    variants: {
      variant: {
        primary: [
          filled,
          "bg-button-primary text-button-primary-label hover:bg-button-primary-hover active:bg-button-primary-pressed focus-visible:outline-button-primary-focused-border disabled:bg-button-primary-disabled disabled:text-button-primary-disabled-label",
        ],
        secondary: [
          filled,
          "bg-button-secondary text-button-secondary-label hover:bg-button-secondary-hover active:bg-button-secondary-pressed focus-visible:outline-button-secondary-focused-border disabled:bg-button-secondary-disabled disabled:text-button-secondary-disabled-label",
        ],
        tertiaryBlur:
          "bg-blue-tertiary-blur hover:bg-blue-tertiary text-text-accent-lightbg typo-headline-small rounded-buttonsM",
        glass: "bg-background-blur hover:glass-glow backdrop-blur-md rounded-buttonsL",
        outline: "border bg-surface shadow-xs hover:bg-background hover:text-text-primary",
        link: "text-text-primary underline-offset-4 underline",
      },
      size: buttonSizes,
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "primary",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size }), "press-feedback", className)}
      {...props}
    />
  )
}

export { Button, buttonVariants }
