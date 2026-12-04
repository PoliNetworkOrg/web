import {
  FiAward,
  FiCalendar,
  FiCloud,
  FiCpu,
  FiEdit,
  FiEdit2,
  FiHeadphones,
  FiMonitor,
  FiRepeat,
  FiSettings,
  FiShare2,
  FiSmartphone,
  FiTrendingUp,
  FiUsers,
} from "react-icons/fi"
import communication from "@/assets/icons/team/communication.svg?img"
import type { CardIconProps } from "@/components/card-icon/types"
import type { Messages } from "@/i18n/messages"

/** A team's key in the `team.teams` messages, where its title and description are */
export type TeamKey = keyof Messages["team"]["teams"]

export type Team = {
  /** The section's anchor, also the team's id in lib/people */
  id: string
  key: TeamKey
  /** Each specialism's name is in `team.roles` */
  roles: { key: keyof Messages["team"]["roles"]; icon: CardIconProps["icon"] }[]
  /** Figma alternates the sections: text on the right for HR, title and text side by side for Events. */
}

export const teams: Team[] = [
  {
    id: "it",
    key: "it",
    roles: [
      { key: "frontend", icon: FiMonitor },
      { key: "backend", icon: FiCpu },
      { key: "devops", icon: FiCloud },
      { key: "automation", icon: FiRepeat },
    ],
  },
  {
    id: "design-marketing",
    key: "designMarketing",
    roles: [
      { key: "brand", icon: FiEdit2 },
      { key: "social", icon: FiSmartphone },
      { key: "copywriting", icon: communication.src },
      { key: "marketing", icon: FiTrendingUp },
    ],
  },
  {
    id: "hr",
    key: "hr",
    roles: [
      { key: "recruiting", icon: FiUsers },
      { key: "organisation", icon: FiEdit },
      { key: "community", icon: FiAward },
      { key: "teamBuilding", icon: FiCalendar },
    ],
  },
  {
    id: "events-partnership",
    key: "eventsPartnership",
    roles: [
      { key: "events", icon: FiHeadphones },
      { key: "partnership", icon: FiUsers },
      { key: "projectManagement", icon: FiSettings },
      { key: "networking", icon: FiShare2 },
    ],
  },
]

/** An email to HR, with the subject in the page's language: `team.application.subject` or `teamSubject` */
export function applicationHref(subject: string) {
  return `mailto:hr@polinetwork.org?subject=${encodeURIComponent(subject)}`
}
