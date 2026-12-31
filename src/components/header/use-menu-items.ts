import { useHasPosts } from "@/utils/use-has-posts"
import { headerMenuItems } from "./constants"

/** The header's menus, with the blog only once it has something to read */
export function useMenuItems() {
  if (useHasPosts()) return headerMenuItems
  return headerMenuItems.map((item) =>
    "menu" in item ? { ...item, menu: item.menu.filter((subItem) => subItem.href !== "/blog") } : item
  )
}
