import type { ApiInput, ApiOutput } from "@/types"

type CatalogGroup = ApiOutput["groups"]["search"]["getAll"][number]
type FoundGroup = ApiOutput["groups"]["search"]["search"]["groups"][number]

export type VisibleGroup = Pick<CatalogGroup, "id" | "title" | "type" | "labels"> & { joinUrl: string }
export type SearchGroup = Pick<FoundGroup, "telegramId" | "title" | "type"> & { joinUrl: string }

export type GroupLinkReportInput = ApiInput["web"]["reports"]["create"]
export type BrokenGroupLinkReportInput = Extract<GroupLinkReportInput, { reportType: "broken_link" }>
export type MissingGroupLinkReportInput = Extract<GroupLinkReportInput, { reportType: "missing" }>

export type GroupLinkReportResult = { ok: true } | { ok: false; error: "UNKNOWN" | "RATE_LIMITED" }

type FreshmanOutput = ApiOutput["web"]["freshman"]["getContent"]
export type FreshmanCard = FreshmanOutput["resources"][number]
export type FreshmanContent = Pick<FreshmanOutput, "resources" | "faqs"> & { telegram: FreshmanCard[] }

export type Acknowledgements = ApiOutput["web"]["acknowledgements"]["list"]
export type AcknowledgementCredit = Acknowledgements["projects"][number]["credits"][number]
/** The icons a section can show; `directory-view.tsx` draws each one */
export type AcknowledgementIcon = Acknowledgements["projects"][number]["sections"][number]["icon"]
