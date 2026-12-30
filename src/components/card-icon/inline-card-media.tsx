import type { ImageSource } from "@/components/image"
import { cn } from "@/lib/utils"
import { GradientIcon, type GradientIconType } from "../gradient-icon"
import { CardMediaImage } from "./card-media-image"
import type { ResponsiveCardSize } from "./types"
import { getIconSizeClasses, getInlineContainerClasses } from "./utils"

export function InlineCardMedia({
  icon,
  size,
  style = "tile",
}: {
  icon: GradientIconType | ImageSource
  size: ResponsiveCardSize
  style?: "tile" | "gradient"
}) {
  // No tile: the icon alone, a little larger, in the title's gradient
  if (style === "gradient" && typeof icon === "function")
    return <GradientIcon icon={icon} className="size-7 shrink-0" />

  const wrapperClassName = cn(
    "flex shrink-0 items-center justify-center rounded-lg bg-blue-tertiary text-text-primary dark:text-text-accent-lightbg",
    getInlineContainerClasses(size)
  )

  if (typeof icon !== "function") {
    return (
      <div className={wrapperClassName}>
        <CardMediaImage
          src={icon}
          width={24}
          height={24}
          className={cn(getIconSizeClasses("inline"), "object-contain")}
        />
      </div>
    )
  }

  const Icon = icon
  return (
    <div className={wrapperClassName}>
      <Icon className={getIconSizeClasses("inline")} />
    </div>
  )
}
