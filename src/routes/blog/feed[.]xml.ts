import { createFileRoute } from "@tanstack/react-router"
import { translate } from "@/i18n"
import { splitLocalePath } from "@/i18n/config"
import { loadMessages } from "@/i18n/messages"
import { blogFeed } from "@/lib/blog-feed.server"
import { SITE_URL } from "@/lib/site.server"
import { getFeedPosts } from "@/queries/blog-feed.server"
import { logFailure } from "@/queries/posts.server"

/** `/blog/feed.xml` and `/en/blog/feed.xml`: the router matches both here, the address says which language */
export const Route = createFileRoute("/blog/feed.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { locale } = splitLocalePath(new URL(request.url).pathname)
        const context = { locale, messages: await loadMessages(locale) }
        const t = translate(context, "blog")
        let posts: Awaited<ReturnType<typeof getFeedPosts>>
        try {
          posts = await getFeedPosts()
        } catch (error) {
          logFailure("Failed to fetch the posts of the feed:", error)
          // Not an empty feed: readers would take the articles for gone
          return new Response("Service Unavailable", {
            status: 503,
            headers: { "Cache-Control": "no-store", "Retry-After": "300" },
          })
        }
        const feed = blogFeed({
          posts,
          locale,
          title: t("feed.title"),
          description: t("list.description"),
          siteUrl: SITE_URL,
        })
        return new Response(feed, {
          headers: {
            "Content-Type": "application/rss+xml; charset=utf-8",
            // Readers ask often and every answer costs a call per article
            "Cache-Control": "public, max-age=300",
          },
        })
      },
    },
  },
})
