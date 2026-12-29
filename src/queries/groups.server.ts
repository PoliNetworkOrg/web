import { trpc } from "@/lib/backend.server"
import { takeLinkReport } from "@/lib/report-limit.server"
import type { GroupLinkReportInput, GroupLinkReportResult, SearchGroup, VisibleGroup } from "@/queries/types"
import { courseFacetsForLevel } from "@/utils/labels"

/*
 * A group's link on the site is its `joinUrl`, the permanent short URL. `link` may be the invite itself, which must not
 * reach a page or a server function's answer: only the fields the site shows are passed on, and a group without a
 * short URL is left out.
 */

export async function searchGroups(query: string, limit: number = 6): Promise<SearchGroup[]> {
  const { groups } = await trpc.groups.search.search.query({ query, limit })
  return groups.flatMap(({ hide, joinUrl, telegramId, title, type }) =>
    !hide && joinUrl ? [{ telegramId, title, type, joinUrl }] : []
  )
}

export async function getVisibleGroups(signal?: AbortSignal): Promise<VisibleGroup[]> {
  try {
    const groups = await trpc.groups.search.getAll.query(undefined, { signal })
    return groups.flatMap(({ hide, joinUrl, id, title, type, labels }) =>
      !hide && joinUrl ? [{ id, title, type, labels, joinUrl }] : []
    )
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
