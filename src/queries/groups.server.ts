import { trpc } from "@/lib/backend.server"
import { backendRequest } from "@/queries/backend-request.server"
import type { GroupLinkReportInput, GroupLinkReportResult, VisibleGroup } from "@/queries/types"
import { courseFacetsForLevel } from "@/utils/labels"

export function searchGroups(query: string, limit: number = 6) {
  return backendRequest("group search", () => trpc.groups.search.search.query({ query, limit }))
}

export async function getVisibleGroups(): Promise<VisibleGroup[]> {
  const groups = await backendRequest("groups", () => trpc.groups.search.getAll.query())
  return groups.filter((g): g is VisibleGroup => !g.hide && !!g.link)
}

export async function getCoursesForLevel(school: string, level: string) {
  return [...courseFacetsForLevel(await getVisibleGroups(), school, level).keys()].sort()
}

export async function reportGroupLink(input: GroupLinkReportInput): Promise<GroupLinkReportResult> {
  try {
    await trpc.web.reports.create.mutate(input)
    return { ok: true }
  } catch (error) {
    console.error(error)
    return { ok: false, error: "UNKNOWN" }
  }
}
