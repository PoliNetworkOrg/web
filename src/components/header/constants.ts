import { FiChevronRight } from "react-icons/fi"
import type { HeaderMenuItem } from "./types"

/** The materials archives, one per degree programme (the old site's `/materials/view/`). */
export const MATERIALS_URL = "/materiali"
export const headerMenuItems: HeaderMenuItem[] = [
  {
    key: "resources",
    menu: [
      { key: "projects", href: "/progetti", icon: FiChevronRight },
      { key: "notes", href: MATERIALS_URL, icon: FiChevronRight },
      { key: "calendar", href: "/calendario", icon: FiChevronRight },
      { key: "faq", href: "/faq", icon: FiChevronRight },
    ],
  },
  {
    key: "community",
    menu: [
      { key: "groups", href: "/gruppi", icon: FiChevronRight },
      { key: "freshmen", href: "/matricole", icon: FiChevronRight },
      { key: "associations", href: "/associazioni", icon: FiChevronRight },
      { key: "events", href: "/eventi", icon: FiChevronRight },
      { key: "representatives", href: "/rappresentanti", icon: FiChevronRight },
      { key: "blog", href: "/blog", icon: FiChevronRight },
    ],
  },
  {
    key: "aboutUs",
    menu: [
      { key: "about", href: "/noi", icon: FiChevronRight },
      { key: "history", href: "/storia", icon: FiChevronRight },
      { key: "documents", href: "/documenti", icon: FiChevronRight },
      { key: "acknowledgements", href: "/ringraziamenti", icon: FiChevronRight },
    ],
  },
  {
    key: "collaborate",
    menu: [
      { key: "structure", href: "/struttura", icon: FiChevronRight },
      { key: "teams", href: "/team", icon: FiChevronRight },
      { key: "join", href: "/unisciti", icon: FiChevronRight },
      { key: "collaborateWithUs", href: "/collabora", icon: FiChevronRight },
      { key: "contacts", href: "/contatti", icon: FiChevronRight },
    ],
  },
]

/** The page is the item itself or one of its subpages (e.g. a project under `/progetti`). */
export function isActiveHref(pathname: string, href: string) {
  return href.startsWith("/") && (pathname === href || pathname.startsWith(`${href}/`))
}
