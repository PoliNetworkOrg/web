import type { IconType } from "react-icons"

export type TabsNavigationItem = {
  value: string
  label: string
  icon?: IconType
}

export type TabsNavigationProps = {
  items: TabsNavigationItem[]
  className?: string
  /** Names the strip for screen readers when no heading does */
  "aria-label"?: string
}
