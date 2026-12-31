import { cn } from "@/lib/utils"

type GlassProps = React.ComponentProps<"div"> & {
  /**
   * Keeps the live blur on phones too: for glass that floats over the content (header, banners, dropdowns) and for
   * surfaces that set their own mobile background.
   */
  frosted?: boolean
}

/**
 * On phones the glass that scrolls with the page has no live blur, which the GPU would work out again for every card at
 * every frame. A denser fill looks nearly the same, as the shapes behind are already blurred.
 */
const FLAT_ON_PHONES = "max-md:bg-surface/65 max-md:backdrop-blur-none dark:max-md:bg-surface/55"

export function Glass({ children, frosted = false, ...props }: GlassProps) {
  return (
    <div
      {...props}
      // A gray-200 rim would glare on a dark page: there it takes the faint light edge of the other panels
      className={cn(
        "glass-light rounded-lg border border-gray-200 bg-surface/40 p-4 backdrop-blur-md dark:border-edge/50",
        !frosted && FLAT_ON_PHONES,
        props.className
      )}
    >
      {children}
    </div>
  )
}
