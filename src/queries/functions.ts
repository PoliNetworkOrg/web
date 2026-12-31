import { createServerFn } from "@tanstack/react-start"
import { setResponseStatus } from "@tanstack/react-start/server"
import { z } from "zod"
import type { Project } from "@/components/projects/resources"
import { TIME_ZONE } from "@/i18n"
import { LOCALES } from "@/i18n/config"
import { calendarDayKey } from "@/lib/event-schedule"
import type { GroupLinkReportInput } from "@/queries/types"
import {
  courseCohortFromLabels,
  courseFacetsForLevel,
  courseLabel,
  EXTRA_LABEL,
  levelLabel,
  matchesLabelBranch,
  SITE_LABEL,
  schoolLabel,
} from "@/utils/labels"
import { mergeGroupsByTitle } from "@/utils/merge-groups"
import { getAcknowledgements } from "./acknowledgements.server"
import { associationPortalUrl, getAllAssociations, getUpcomingEvents } from "./associations.server"
import { hasPublishedPosts } from "./blog-presence.server"
import { findDocument, getDocumentCatalog } from "./documents.server"
import { getAllFaqs } from "./faqs.server"
import { getFreshmanContent } from "./freshman.server"
import { getCoursesForLevel, getVisibleGroups, reportGroupLink, searchGroups } from "./groups.server"
import { getLatestGuidaMatricola } from "./guida-matricola.server"
import { getArticle, getArticlePreview, getBlogPage, getRelatedArticles } from "./posts.server"
import { getAllProjects, getProject } from "./projects.server"

/**
 * What the pages read from the backend. Each function runs on the server only, with the website's service token; the
 * browser calls them while navigating. They return what the page shows and nothing more: the whole list of groups, for
 * example, never leaves the server.
 */

export const fetchProjects = createServerFn().handler(() => getAllProjects())

/** The first four live projects, in the order set from the admin dashboard */
export const fetchFeaturedProjects = createServerFn().handler(async () =>
  (await getAllProjects()).filter((project) => project.category !== "deprecated").slice(0, 4)
)

/** The four tools shown on /storia, matched by name against the projects from the backend */
const HISTORY_PROJECTS = [/graduatori/i, /\btol\b/i, /aule/i, /webeep/i]

/** For each of `HISTORY_PROJECTS`, its project or `null`; a project matched once isn't matched twice */
export const fetchHistoryProjects = createServerFn().handler(async () => {
  // Deprecated projects are left out, like on the home page
  const projects = (await getAllProjects()).filter((project) => project.category !== "deprecated")
  const used = new Set<Project["id"]>()
  return HISTORY_PROJECTS.map((match) => {
    const project = projects.find((candidate) => !used.has(candidate.id) && match.test(candidate.title))
    if (project) used.add(project.id)
    return project ?? null
  })
})

export const fetchProject = createServerFn()
  .validator(z.union([z.object({ id: z.number().int() }), z.object({ slug: z.string().max(200) })]))
  .handler(({ data }) => getProject(data))

export const fetchFaqs = createServerFn().handler(() => getAllFaqs())
/** The server's clock, so that "today" and "in progress" read the same on the server and after hydration. */
function clock() {
  const now = new Date()
  return { now: now.toISOString(), today: calendarDayKey(TIME_ZONE)(now) }
}
export const fetchAssociationsPage = createServerFn().handler(async () => {
  const [associations, events] = await Promise.all([getAllAssociations(), getUpcomingEvents()])
  return { associations, events: (events ?? []).slice(0, 6), portalUrl: associationPortalUrl(), ...clock() }
})
export const fetchEventsPage = createServerFn().handler(async () => {
  // The clock is read after the request, like above, so an event that started meanwhile is already in progress
  const events = await getUpcomingEvents()
  return { events, ...clock() }
})
export const fetchAcknowledgements = createServerFn().handler(() => getAcknowledgements())
export const fetchFreshmanContent = createServerFn().handler(() => getFreshmanContent())
export const fetchDocumentCatalog = createServerFn().handler(() => getDocumentCatalog())
export const fetchDocument = createServerFn()
  .validator(z.object({ slug: z.string() }))
  .handler(({ data }) => findDocument(data.slug))

/** An article in one language. The page of an outage says so in its status too, so it isn't taken for the article */
export const fetchArticle = createServerFn()
  .validator(z.object({ slug: z.string(), locale: z.enum(LOCALES) }))
  .handler(async ({ data }) => {
    const result = await getArticle(data.slug, data.locale)
    if (!result.article) {
      if (result.unavailable) setResponseStatus(503)
      return result
    }
    // An article that moved is only a redirect: nobody reads what comes after it
    const moved = result.article.slug !== data.slug
    const related = moved ? [] : await getRelatedArticles(result.article, data.locale)
    return { article: { ...result.article, related } }
  })

/** A page of the list of articles */
export const fetchBlogPage = createServerFn()
  .validator(
    z.object({
      locale: z.enum(LOCALES),
      tag: z.string().max(100).optional(),
      page: z.number().int().min(1).max(10_000),
    })
  )
  .handler(async ({ data: { locale, ...options } }) => {
    const result = await getBlogPage(locale, options)
    if (result.unavailable) setResponseStatus(503)
    return result
  })

/** Whether the navigation shows the blog */
export const fetchHasPosts = createServerFn().handler(() => hasPublishedPosts())

/** A draft, by the token of its preview link. A POST: the token would be in the address of a GET, which servers log. */
export const fetchArticlePreview = createServerFn({ method: "POST" })
  .validator(z.object({ token: z.string(), locale: z.enum(LOCALES) }))
  .handler(async ({ data }) => {
    const result = await getArticlePreview(data.token, data.locale)
    if (!result.article) setResponseStatus(result.unavailable ? 503 : 404)
    return result
  })

const levelInput = z.object({ school: z.string(), level: z.string() })
const courseInput = levelInput.extend({ course: z.string() })

/**
 * The visible groups, or `null` while the backend can't be asked. The page then says so, and its status says so too
 * (503), instead of listing no groups or answering 404 for a course that exists.
 */
async function visibleGroupsOrOutage() {
  try {
    return await getVisibleGroups()
  } catch (error) {
    console.error(error)
    setResponseStatus(503)
    return null
  }
}

/**
 * The courses of a level that have groups, each with the facets (campus, language…) of its groups. `unavailable`: the
 * backend couldn't be asked, so the list is empty without meaning the level has no courses.
 */
export const fetchCourses = createServerFn()
  .validator(levelInput)
  .handler(async ({ data }) => {
    const groups = await visibleGroupsOrOutage()
    if (!groups) return { courses: [], unavailable: true }
    const facetsByCourse = courseFacetsForLevel(groups, data.school, data.level)
    const courses = [...facetsByCourse]
      .map(([slug, facets]) => ({ slug, facets }))
      .sort((a, b) => (a.slug < b.slug ? -1 : 1))
    return { courses, unavailable: false }
  })

/** The slugs of the courses of a level that have groups, sorted */
export const fetchCourseSlugs = createServerFn()
  .validator(levelInput)
  .handler(({ data }) => getCoursesForLevel(data.school, data.level))

/** Whether the course has groups, which is what makes it exist on the site; `null` when the backend can't say */
export const fetchCourseExists = createServerFn()
  .validator(courseInput)
  .handler(async ({ data }) => {
    const groups = await visibleGroupsOrOutage()
    return groups && courseFacetsForLevel(groups, data.school, data.level).has(data.course)
  })

/**
 * The groups of a course as its page lists them, or `null` when the course has none. `unavailable`: the backend
 * couldn't be asked, so the course may exist and its lists are empty.
 */
export const fetchCourseGroups = createServerFn()
  .validator(courseInput)
  .handler(async ({ data: { school, level, course } }) => {
    const groups = await visibleGroupsOrOutage()
    if (!groups) return { general: [], cohorts: [], hasAnyGroup: false, unavailable: true }
    if (!courseFacetsForLevel(groups, school, level).has(course)) return null

    const site = mergeGroupsByTitle(groups.filter((g) => g.labels.includes(SITE_LABEL)))
    const ofSchool = mergeGroupsByTitle(groups.filter((g) => g.labels.includes(schoolLabel(school))))
    const ofLevel = mergeGroupsByTitle(groups.filter((g) => g.labels.includes(levelLabel(school, level))))

    const coursePath = courseLabel(school, level, course)
    const courseGroups = groups.filter((g) => matchesLabelBranch(g.labels, coursePath))
    const general = mergeGroupsByTitle(
      courseGroups.filter((g) => courseCohortFromLabels(g.labels, coursePath) === null)
    )

    const byCohort = new Map<string, typeof courseGroups>()
    for (const g of courseGroups) {
      const cohort = courseCohortFromLabels(g.labels, coursePath)
      if (cohort === null) continue
      byCohort.set(cohort, [...(byCohort.get(cohort) ?? []), g])
    }

    return {
      // The site, school, level and course groups
      general: [
        ...site.map((group) => ({ group, secondary: false })),
        ...ofSchool.map((group) => ({ group, secondary: false })),
        ...ofLevel.map((group) => ({ group, secondary: true })),
        ...general.map((group) => ({ group, secondary: true })),
      ],
      cohorts: [...byCohort.keys()].sort().map((cohort) => ({
        cohort,
        groups: mergeGroupsByTitle(byCohort.get(cohort) ?? []),
      })),
      hasAnyGroup: site.length > 0 || ofSchool.length > 0 || ofLevel.length > 0 || courseGroups.length > 0,
      unavailable: false,
    }
  })

/** The extra groups, merged by title and sorted. `unavailable`: the backend couldn't be asked, so there are none */
export const fetchExtraGroups = createServerFn().handler(async () => {
  const groups = await visibleGroupsOrOutage()
  if (!groups) return { groups: [], unavailable: true }
  const extra = mergeGroupsByTitle(groups.filter((g) => matchesLabelBranch(g.labels, EXTRA_LABEL)))
  return { groups: extra.sort((a, b) => a.title.localeCompare(b.title)), unavailable: false }
})

export const searchGroupsFn = createServerFn()
  .validator(z.object({ query: z.string(), limit: z.number().int().positive().max(50) }))
  .handler(({ data }) => searchGroups(data.query, data.limit))

/** The backend validates the report: this only forwards it with the website's token */
export const reportGroupLinkFn = createServerFn({ method: "POST" })
  .validator((input: GroupLinkReportInput) => input)
  .handler(({ data }) => reportGroupLink(data))

/** The site's public origin, which only the server knows: absolute URLs in the metadata are built from it */
export const fetchSiteOrigin = createServerFn().handler(async () => {
  const { SITE_URL } = await import("@/lib/site.server")
  return SITE_URL.origin
})

/** Shown while the backend has no guide: the copy shipped with the site */
const FALLBACK_GUIDA = {
  version: "1.0",
  date: "2026-07-14",
  url: "/guida-della-matricola.pdf",
}

/** The latest Guida della Matricola, with its date written out on the server so it reads the same for everyone */
export const fetchGuidaMatricolaView = createServerFn()
  .validator(z.object({ locale: z.enum(LOCALES) }))
  .handler(async ({ data }) => {
    const guida = (await getLatestGuidaMatricola()) ?? FALLBACK_GUIDA
    return {
      version: guida.version,
      url: guida.url,
      releasedOn: new Intl.DateTimeFormat(data.locale, { dateStyle: "long", timeZone: TIME_ZONE }).format(
        new Date(guida.date)
      ),
    }
  })
