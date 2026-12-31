import { createFileRoute } from "@tanstack/react-router"
import { getLevelsForSchool, SCHOOLS } from "@/components/wizard/constants"
import { LOCALES, localizePath } from "@/i18n/config"
import { articlePath, blogPath } from "@/lib/articles"
import { documentsHref } from "@/lib/documents"
import { projectPath } from "@/lib/projects"
import { SITE_URL } from "@/lib/site.server"
import { escapeXml } from "@/lib/xml"
import { getPostIndex } from "@/queries/blog-feed.server"
import { getDocumentCatalog } from "@/queries/documents.server"
import { getVisibleGroups } from "@/queries/groups.server"
import { getAllProjects } from "@/queries/projects.server"
import type { VisibleGroup } from "@/queries/types"
import { courseFacetsForLevel } from "@/utils/labels"
import { isWellFormedPathname } from "@/utils/request-path"

/** The pages reachable from the navigation */
const ROUTES = [
  "/",
  "/noi",
  "/storia",
  "/ringraziamenti",
  "/struttura",
  "/team",
  "/unisciti",
  "/collabora",
  "/contatti",
  "/gruppi",
  "/gruppi/didattica",
  "/gruppi/extra",
  "/matricole",
  "/matricole/guida",
  "/materiali",
  "/associazioni",
  "/eventi",
  "/rappresentanti",
  "/faq",
  "/calendario",
  "/progetti",
  documentsHref,
  "/privacy",
]

/** Every school and level of the groups' wizard: they are fixed, and each has its own page */
const WIZARD_ROUTES = SCHOOLS.flatMap((school) => [
  `/gruppi/didattica/${school.slug}`,
  ...getLevelsForSchool(school.slug).map((level) => `/gruppi/didattica/${school.slug}/${level.slug}`),
])

/**
 * The page of each course with groups, the one people land on when they search for their course's group. None while
 * the backend is down, so the rest of the sitemap still answers.
 */
async function coursePaths(signal: AbortSignal) {
  let groups: VisibleGroup[]
  try {
    groups = await getVisibleGroups(signal)
  } catch (error) {
    console.error(error)
    return []
  }
  return SCHOOLS.flatMap((school) =>
    getLevelsForSchool(school.slug).flatMap((level) =>
      [...courseFacetsForLevel(groups, school.slug, level.slug).keys()]
        .sort()
        .map((course) => `/gruppi/didattica/${school.slug}/${level.slug}/${encodeURIComponent(course)}`)
        .filter(isWellFormedPathname)
    )
  )
}

/** The documents listed on /documenti. Unlisted ones are kept out of search results, so they stay out of here too. */
async function documentPaths(signal: AbortSignal) {
  const { categories } = await getDocumentCatalog(signal)
  return categories.flatMap((category) =>
    category.documents.map((document) => `${documentsHref}/view/${encodeURIComponent(document.slug)}`)
  )
}

/** `/blog` and every article, with when it last changed. None without a published post, or with the backend down. */
async function blogPages(signal: AbortSignal) {
  const posts = await getPostIndex(signal)
  if (posts.length === 0) return []
  const latest = posts.map((post) => post.updatedAt).sort()
  return [
    { path: blogPath(), lastModified: latest.at(-1) },
    ...posts.map((post) => ({ path: articlePath(post.slug), lastModified: post.updatedAt })),
  ]
}

/** How long the sitemap waits for the courses or the documents, as long as `getAllProjects` waits for the projects */
const SECTION_TIMEOUT_MS = 15_000

/** The section's pages, or none once it takes longer than that: a stalled backend never holds up the rest */
async function withinDeadline<T>(name: string, section: (signal: AbortSignal) => Promise<T[]>): Promise<T[]> {
  const controller = new AbortController()
  let timer: ReturnType<typeof setTimeout> | undefined
  const deadline = new Promise<T[]>((resolve) => {
    timer = setTimeout(() => {
      console.error(`The sitemap's ${name} timed out`)
      controller.abort()
      resolve([])
    }, SECTION_TIMEOUT_MS)
  })
  try {
    return await Promise.race([section(controller.signal), deadline])
  } finally {
    clearTimeout(timer)
  }
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        // The pages made from the backend's data, asked for on each request so a new one is listed without a deploy.
        // Each project's page includes the deprecated ones: they are listed on /progetti, and several are the old
        // site's pages search engines already know. With the backend down there are none, and the rest still answers.
        const [projects, courses, documents, blog] = await Promise.all([
          getAllProjects().then((all) => all.map(projectPath)),
          withinDeadline("courses", coursePaths),
          withinDeadline("documents", documentPaths),
          withinDeadline("blog", blogPages),
        ])
        // Every page in every language, each listing all its versions so search engines know they are the same page
        const pages: { path: string; lastModified?: string }[] = [
          ...[...ROUTES, ...WIZARD_ROUTES, ...courses, ...projects, ...documents].map((path) => ({ path })),
          ...blog,
        ]
        const urls = pages.flatMap(({ path: route, lastModified }) => {
          const modified = lastModified ? `<lastmod>${escapeXml(lastModified)}</lastmod>\n` : ""
          const href = (locale: (typeof LOCALES)[number]) =>
            escapeXml(new URL(localizePath(route, locale), SITE_URL).href)
          const alternates = LOCALES.map(
            (locale) => `<xhtml:link rel="alternate" hreflang="${locale}" href="${href(locale)}"/>`
          ).join("\n")
          return LOCALES.map((locale) => `<url>\n<loc>${href(locale)}</loc>\n${modified}${alternates}\n</url>`)
        })
        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`,
          {
            headers: {
              "Content-Type": "application/xml; charset=utf-8",
              "Cache-Control": "public, max-age=0, must-revalidate",
            },
          }
        )
      },
    },
  },
})
