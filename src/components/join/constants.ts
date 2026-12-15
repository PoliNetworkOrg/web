import adsClick from "@/assets/icons/join/ads-click.svg?img"
import calendarClock from "@/assets/icons/join/calendar-clock.svg?img"
import chat from "@/assets/icons/join/chat.svg?img"
import code from "@/assets/icons/join/code.svg?img"
import conversation from "@/assets/icons/join/conversation.svg?img"
import events from "@/assets/icons/join/events.svg?img"
import hr from "@/assets/icons/join/hr.svg?img"
import mail from "@/assets/icons/join/mail.svg?img"
import palette from "@/assets/icons/join/palette.svg?img"
import partnerExchange from "@/assets/icons/join/partner-exchange.svg?img"
import privacy from "@/assets/icons/join/privacy.svg?img"
import regulations from "@/assets/icons/join/regulations.svg?img"
import reply from "@/assets/icons/join/reply.svg?img"
import report from "@/assets/icons/join/report.svg?img"
import starShine from "@/assets/icons/join/star-shine.svg?img"
import statute from "@/assets/icons/join/statute.svg?img"
import type { InfoCardData } from "@/components/collabora/info-card"
import type { StaticImage } from "@/components/image"
import type { Messages } from "@/i18n/messages"
import { memberPrivacyHref, regulationsHref, statuteHref } from "@/lib/documents"

type JoinMessages = Messages["unisciti"]

const iconClassName = "dark:icon-gradient mr-3 h-auto w-7 md:mr-0 md:w-13"

/** A card's look; its title and description are in the messages under its key */
export type JoinCard<Key extends string> = Omit<InfoCardData, "title" | "description"> & { key: Key }

/** Texts in `unisciti.admin.cards` */
export const adminCards: JoinCard<keyof JoinMessages["admin"]["cards"]>[] = [
  { key: "answers", icon: chat, iconClassName },
  { key: "removes", icon: report, iconClassName },
  { key: "moderates", icon: starShine, iconClassName },
  { key: "strengthens", icon: adsClick, iconClassName },
]

/** Texts in `unisciti.admin.steps` */
export const adminSteps: JoinCard<keyof JoinMessages["admin"]["steps"]>[] = [
  { key: "activity", icon: calendarClock, iconClassName },
  { key: "interview", icon: conversation, iconClassName },
  { key: "headAdmin", icon: partnerExchange, iconClassName },
]

/** Texts in `unisciti.teams.cards` */
export const teamCards: JoinCard<keyof JoinMessages["teams"]["cards"]>[] = [
  { key: "development", href: "/team#it", icon: code, iconClassName },
  { key: "communication", href: "/team#design-marketing", icon: palette, iconClassName },
  { key: "hr", href: "/team#hr", icon: hr, iconClassName },
  { key: "eventsPartnership", href: "/team#events-partnership", icon: events, iconClassName },
]

/** An email with its subject, which comes from the messages in the page's language */
export const mailto = (address: string, subject: string) => `mailto:${address}?subject=${encodeURIComponent(subject)}`

export const ADMIN_APPLICATION_ADDRESS = "hr@polinetwork.org"

export const MEMBERSHIP_ADDRESS = "info@polinetwork.org"

/** Texts in `unisciti.membership.steps`; the email's subject is `unisciti.membership.emailSubject` */
export const membershipSteps = [
  { key: "statute", icon: statute, href: statuteHref },
  { key: "regulations", icon: regulations, href: regulationsHref },
  { key: "privacy", icon: privacy, href: memberPrivacyHref },
  { key: "email", icon: mail, email: MEMBERSHIP_ADDRESS },
  { key: "wait", icon: reply },
] as const satisfies {
  key: keyof JoinMessages["membership"]["steps"]
  icon: StaticImage
  href?: string
  email?: string
}[]
