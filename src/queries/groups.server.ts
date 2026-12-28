import { trpc } from "@/lib/backend.server"
import { takeLinkReport } from "@/lib/report-limit.server"
import { backendRequest } from "@/queries/backend-request.server"
import type { GroupLinkReportInput, GroupLinkReportResult, SearchGroup, VisibleGroup } from "@/queries/types"
import { courseFacetsForLevel } from "@/utils/labels"

// The backend owns the code and the shortener's domain. Older deployments may omit joinUrl.
function publicJoinUrl(group: { hide: boolean }): string | null {
  if (group.hide || !("joinUrl" in group) || typeof group.joinUrl !== "string") return null
  const url = URL.parse(group.joinUrl)
  if (
    !url ||
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    !/^\/g\/[a-z\d]+$/i.test(url.pathname)
  ) {
    return null
  }
  return url.href
}

export async function searchGroups(query: string, limit: number = 6): Promise<SearchGroup[]> {
  const { groups } = await backendRequest("group search", () => trpc.groups.search.search.query({ query, limit }))
  return groups.flatMap((group) => {
    const joinUrl = publicJoinUrl(group)
    return joinUrl ? [{ telegramId: group.telegramId, title: group.title, type: group.type, joinUrl }] : []
  })
}

export async function getVisibleGroups(signal?: AbortSignal): Promise<VisibleGroup[]> {
  const groups = await backendRequest("groups", () => trpc.groups.search.getAll.query(undefined, { signal }))
  return groups.flatMap((group) => {
    const joinUrl = publicJoinUrl(group)
    return joinUrl ? [{ id: group.id, title: group.title, type: group.type, labels: group.labels, joinUrl }] : []
  })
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
