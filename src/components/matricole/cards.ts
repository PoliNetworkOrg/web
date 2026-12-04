import type { IconType } from "react-icons"
import {
  FiBarChart2,
  FiBell,
  FiBook,
  FiDollarSign,
  FiFolder,
  FiHome,
  FiMap,
  FiMonitor,
  FiRadio,
  FiRefreshCw,
  FiRepeat,
  FiShoppingCart,
  FiUserCheck,
  FiUsers,
} from "react-icons/fi"
import type { CardIconProps } from "@/components/card-icon/types"
import type { Locale } from "@/i18n/config"
import { inLocale } from "@/i18n/localized"
import type { FreshmanCard } from "@/queries/types"

const icons: Record<FreshmanCard["icon"], IconType> = {
  chart: FiBarChart2,
  monitor: FiMonitor,
  book: FiBook,
  map: FiMap,
  news: FiRadio,
  money: FiDollarSign,
  folder: FiFolder,
  repeat: FiRepeat,
  refresh: FiRefreshCw,
  bell: FiBell,
  user: FiUserCheck,
  users: FiUsers,
  cart: FiShoppingCart,
  home: FiHome,
}

/** A card in `locale`. The English texts are read loosely: the backend SDK in use may predate them. */
export function freshmanCardProps(
  card: FreshmanCard & { titleEn?: string; descriptionEn?: string },
  locale: Locale
): CardIconProps {
  return {
    title: inLocale(card.title, card.titleEn, locale),
    description: inLocale(card.description, card.descriptionEn, locale),
    icon: icons[card.icon],
    href: card.href || undefined,
  }
}

/**
 * The large resource cards (featured, "Guida della matricola", "Materiali"). Their one-sentence descriptions were
 * capped at 240px inside cards three times as wide; 448px keeps them to one or two lines.
 */
export const FEATURED_CARD = {
  align: "start",
  size: "compact",
  className: "h-full min-h-50 [&_p]:max-w-md",
} as const satisfies Partial<CardIconProps>
