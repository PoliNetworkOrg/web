import type { ReactNode } from "react"
import type { GradientIconType } from "@/components/gradient-icon"
import type { ImageSource } from "@/components/image"

export type CardSize = "compact" | "xs" | "sm" | "md" | "lg" | "inline" | "inline-sm"
export type CardBreakpoint = "base" | "sm" | "md" | "lg"
export type CardAlign = "center" | "start" | "inline"

export type SizeClassMap = Record<CardSize, string>

export type ResponsiveCardSizeConfig = {
  base: CardSize
  sm?: CardSize
  md?: CardSize
  lg?: CardSize
}

export type ResponsiveCardSize = CardSize | ResponsiveCardSizeConfig

export type SharedCardProps = {
  title: string
  /** A short status beside the title, e.g. that the feature isn't live yet. */
  badge?: string
  icon: GradientIconType | ImageSource
  size?: ResponsiveCardSize
  align?: CardAlign
  href?: string
  rel?: string
  /** An action card uses a native button instead of a link. */
  onClick?: () => void
  /** Defaults to whether the card has a link or an action. */
  hoverEffect?: boolean
  className?: string
  /** Overrides the title's type size from `size`, e.g. a smaller title on phones. */
  titleClassName?: string
  /** With `align="inline"`: the icon on a light blue tile (the default), or alone in the blue gradient of the title. */
  inlineIcon?: "tile" | "gradient"
}

export type CardIconProps = SharedCardProps & {
  cta?: string
  description?: ReactNode
}
