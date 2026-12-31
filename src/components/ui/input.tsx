import type * as React from "react"
import { cn } from "@/lib/utils"
import { Glass } from "../glass"

type InputProps = React.ComponentProps<"input"> & {
  icon?: React.ReactNode
  /** Shown after the text, inside the field: a button that acts on it, such as one that clears it */
  end?: React.ReactNode
  containerClassName?: string
}

function Input({ icon, end, className, containerClassName, ...inputProps }: InputProps) {
  const padding = icon ? "px-6" : "px-4"
  return (
    <Glass
      frosted
      className={cn(
        "inline-flex w-full items-stretch",
        "border border-edge/50",
        // The label carries the horizontal padding and the input the vertical one (p-0 drops Glass's p-4): a 44px+
        // tap target where every click focuses the input
        "p-0",
        // The input drops its own outline: the field brightens instead, like the site's other glass on hover. A blue
        // ring showed on every click, since a text field is always :focus-visible. The dark surface is the same slate as the
        // glass, so there the rim brightens too
        "transition-colors focus-within:border-edge focus-within:bg-surface/70 dark:focus-within:border-white/60",
        "rounded-buttonsM",
        "bg-background-blur",
        containerClassName
      )}
    >
      {/* A label around the icon and the input: clicks on the icon and the padding focus the input too. `end` stays
          outside it, so a button there is not read as part of the field's name */}
      <label className={cn("flex min-w-0 flex-1 items-center gap-2.5", padding, end ? "pe-2.5" : undefined)}>
        {icon && (
          <span aria-hidden className="flex h-6 w-6 shrink-0 items-center justify-center text-text-primary">
            {icon}
          </span>
        )}

        <input
          type={inputProps.type}
          placeholder={inputProps.placeholder ?? undefined}
          data-slot="input"
          {...inputProps}
          className={cn(
            "w-full border-none bg-transparent outline-none",
            icon ? "py-3" : "py-2",
            "typo-body-medium text-text-primary placeholder:text-text-secondary",
            className
          )}
        />
      </label>
      {end && <span className={cn("flex shrink-0 items-center", icon ? "pe-6" : "pe-4")}>{end}</span>}
    </Glass>
  )
}

export { Input }
