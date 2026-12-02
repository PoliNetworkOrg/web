import { FiArrowUpRight, FiChevronRight } from "react-icons/fi"
import type { HeaderMenuItem } from "./types"

/** The materials archive, on the old site. */
export const MATERIALS_URL = "https://polinetwork.org/it/materials/view/"
export const headerMenuItems: HeaderMenuItem[] = [
  {
    key: "resources",
    menu: [
      { key: "projects", href: "/progetti", icon: FiChevronRight },
      // Leaves the site: ↗ instead of ›, as in the rest of the site
      { key: "notes", href: MATERIALS_URL, icon: FiArrowUpRight },
      { key: "guides", href: "/guide", icon: FiChevronRight },
      { key: "documents", href: "/documenti", icon: FiChevronRight },
      { key: "faq", href: "/faq", icon: FiChevronRight },
    ],
  },
  {
    key: "community",
    menu: [
      { key: "groups", href: "/gruppi", icon: FiChevronRight },
      { key: "freshmen", href: "/matricole", icon: FiChevronRight },
      { key: "associations", href: "/associazioni", icon: FiChevronRight },
    ],
  },
  {
    key: "aboutUs",
    menu: [
      { key: "about", href: "/chi-siamo", icon: FiChevronRight },
      { key: "history", href: "/storia", icon: FiChevronRight },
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
