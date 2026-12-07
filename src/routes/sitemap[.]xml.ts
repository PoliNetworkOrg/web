import { createFileRoute } from "@tanstack/react-router"
import { LOCALES, localizePath } from "@/i18n/config"
import { projectPath } from "@/lib/projects"
import { SITE_URL } from "@/lib/site.server"
import { getAllProjects } from "@/queries/projects.server"

/** The pages reachable from the navigation; the per-course pages are listed by their wizards */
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
  "/rappresentanti",
  "/faq",
  "/calendario",
  "/progetti",
  "/privacy",
]

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        // Each project's page too, the deprecated ones included: they are listed on /progetti, and several are the old
        // site's pages search engines already know. With the backend down there are none, and the rest still answers.
        const projects = (await getAllProjects().catch(() => [])).map(projectPath)
        // Every page in every language, each listing all its versions so search engines know they are the same page
        const urls = [...ROUTES, ...projects].flatMap((route) => {
          const href = (locale: (typeof LOCALES)[number]) => new URL(localizePath(route, locale), SITE_URL).href
          const alternates = LOCALES.map(
            (locale) => `<xhtml:link rel="alternate" hreflang="${locale}" href="${href(locale)}"/>`
          ).join("\n")
          return LOCALES.map((locale) => `<url>\n<loc>${href(locale)}</loc>\n${alternates}\n</url>`)
        })
        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`,
          { headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=0, must-revalidate" } }
        )
      },
    },
  },
})
