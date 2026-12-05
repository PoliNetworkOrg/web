import { createFileRoute, notFound, Outlet } from "@tanstack/react-router"

/**
 * The guides are switched off for now: every page under /guide answers as a missing page, and nothing on the site links
 * to them. Their pages and components are kept; removing this `beforeLoad` (and adding back the links in the header,
 * the sitemap and the FAQ) turns them on again.
 */
export const Route = createFileRoute("/guide")({
  beforeLoad: () => {
    throw notFound()
  },
  component: Outlet,
})
