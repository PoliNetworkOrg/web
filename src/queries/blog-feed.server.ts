import { trpc } from "@/lib/backend.server"
import { isMissingPost, logFailure, withDeadline } from "@/queries/posts.server"

/** How many articles a feed has */
export const FEED_SIZE = 20

/** How long the posts of the feed are kept in memory */
const KEPT_MS = 5 * 60_000

type FeedPosts = Awaited<ReturnType<typeof readFeedPosts>>
let kept: { posts: FeedPosts; readAt: number } | undefined
let reading: Promise<FeedPosts> | undefined

/**
 * The latest published posts, with their bodies, the same for both languages: read from the backend at most once every
 * five minutes, however many readers ask. A failure is thrown to who was waiting for it and never kept.
 */
export async function getFeedPosts() {
  if (kept && Date.now() - kept.readAt < KEPT_MS) return kept.posts
  reading ??= readFeedPosts()
    .then((posts) => {
      kept = { posts, readAt: Date.now() }
      return posts
    })
    .finally(() => {
      reading = undefined
    })
  return reading
}

/**
 * The latest published posts, with their bodies. Each body is asked for on its own, all at once, and the whole of it
 * has one deadline. Throws when any of them can't be read: a reader keeps the copy it has and tries again, while an
 * article sent without its text could stay so.
 */
function readFeedPosts() {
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
