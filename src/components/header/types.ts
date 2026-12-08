import type { Messages } from "@/i18n/messages"

/** The key of a menu entry's label in the `header.menu` messages */
export type HeaderMenuKey = keyof Messages["header"]["menu"]

export type HeaderSubmenuItem = {
  key: HeaderMenuKey
  href: string
  icon: React.ElementType
}

export type HeaderMenuItem =
  | {
      key: HeaderMenuKey
      href: string
    }
  | {
      key: HeaderMenuKey
      menu: HeaderSubmenuItem[]
    }
