import { trpc } from "@/lib/backend.server"
import { takeLinkReport } from "@/lib/report-limit.server"
import type { GroupLinkReportInput, GroupLinkReportResult, VisibleGroup } from "@/queries/types"
import { courseFacetsForLevel } from "@/utils/labels"

export async function searchGroups(query: string, limit: number = 6) {
  const res = await trpc.groups.search.search.query({ query, limit })
  return res
}

export async function getVisibleGroups(signal?: AbortSignal): Promise<VisibleGroup[]> {
  try {
    const groups = await trpc.groups.search.getAll.query(undefined, { signal })
    return groups.filter((g): g is VisibleGroup => !g.hide && !!g.link)
  } catch (error) {
    console.error(error)
    return []
  }
}

export async function getCoursesForLevel(school: string, level: string) {
  return [...courseFacetsForLevel(await getVisibleGroups(), school, level).keys()].sort()
}

export async function reportGroupLink(input: GroupLinkReportInput): Promise<GroupLinkReportResult> {
  const giveBack = takeLinkReport()
  if (!giveBack) return { ok: false, error: "RATE_LIMITED" }
  try {
    await trpc.web.reports.create.mutate(input)
    return { ok: true }
  } catch (error) {
    // Only accepted reports count, so retrying during an outage doesn't lock anyone out
    giveBack()
    console.error(error)
    return { ok: false, error: "UNKNOWN" }
  }
}
