import { trpc } from "@/lib/backend.server"
import { isMissingPost, logFailure, withDeadline } from "@/queries/posts.server"

/** How many articles a feed has */
export const FEED_SIZE = 20

/**
 * The latest published posts, with their bodies. Each body is asked for on its own, all at once, and the whole of it
 * has one deadline. Throws when any of them can't be read: a reader keeps the copy it has and tries again, while an
 * article sent without its text could stay so.
 */
export function getFeedPosts() {
  return withDeadline(async (signal) => {
    const { items } = await trpc.web.posts.list.query({ page: 1, limit: FEED_SIZE }, { signal })
    const posts = await Promise.all(
      items.map((item) =>
        trpc.web.posts.get.query({ slug: item.slug }, { signal }).catch((error) => {
          // Unpublished after the list was read
          if (isMissingPost(error)) return null
          throw error
        })
      )
    )
    return posts.filter((post) => post !== null)
  })
}

/** The address and last update of every published post, for the sitemap; none when the backend doesn't answer */
export async function getPostIndex(signal: AbortSignal) {
  try {
    return await trpc.web.posts.index.query(undefined, { signal })
  } catch (error) {
    logFailure("Failed to fetch the index of posts:", error)
    return []
  }
}
