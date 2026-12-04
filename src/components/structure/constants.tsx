import { FiBriefcase, FiCompass, FiFlag, FiUsers } from "react-icons/fi"
import { LuBookUser, LuCodeXml, LuHandshake, LuPencilRuler, LuShield, LuUsersRound } from "react-icons/lu"
import type { Messages } from "@/i18n/messages"

type StructureMessages = Messages["struttura"]

/** Their titles and descriptions are in the `struttura.bodies` messages, under the same key */
export const associationBodies: { id: string; key: keyof StructureMessages["bodies"] }[] = [
  { id: "assemblea", key: "assembly" },
  { id: "consiglio", key: "board" },
  { id: "probiviri", key: "arbiters" },
  { id: "team", key: "teams" },
]

/** Their texts are in `struttura.participation` */
export const participationPaths = [
  { key: "teams", icon: LuUsersRound, href: "/team" },
  { key: "members", icon: FiUsers, href: "/unisciti#socio" },
  { key: "admins", icon: LuShield, href: "/unisciti#admin" },
] as const satisfies { key: keyof StructureMessages["participation"]; icon: unknown; href: string }[]

/** The team each lead heads, named in `struttura.chart.teamNames` */
export const teamLeads = [
  { key: "hr", icon: LuBookUser },
  { key: "it", icon: LuCodeXml },
  { key: "designMarketing", icon: LuPencilRuler },
  { key: "eventsPartnership", icon: LuHandshake },
] as const satisfies { key: keyof StructureMessages["chart"]["teamNames"]; icon: unknown }[]

/** Their texts are in `struttura.legal.facts` */
export const legalFacts = [
  { key: "aps", icon: FiBriefcase },
  { key: "seat", icon: FiCompass },
  { key: "independence", icon: FiFlag },
] as const satisfies { key: keyof StructureMessages["legal"]["facts"]; icon: unknown }[]
