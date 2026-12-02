import { createFileRoute } from "@tanstack/react-router"
import { LOCALES, localizePath } from "@/i18n/config"
import { SITE_URL } from "@/lib/site.server"

/** The pages reachable from the navigation; the per-course pages are listed by their wizards */
const ROUTES = [
  "/",
  "/chi-siamo",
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
  "/associazioni",
  "/guide",
  "/guide/generali",
  "/guide/corso",
  "/faq",
  "/progetti",
]

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () => {
        // Every page in every language, each listing all its versions so search engines know they are the same page
        const urls = ROUTES.flatMap((route) => {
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
