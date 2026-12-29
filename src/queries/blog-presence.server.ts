import { trpc } from "@/lib/backend.server"
import { logFailure, withDeadline } from "@/queries/posts.server"

/**
 * Whether at least one post is published, which is when the navigation shows the blog. Every page asks, so the answer
 * is kept: it is given at once and asked again in the background when it is old.
 */

const FRESH_MS = 60_000
/** How long the pages asked before the first answer wait for it */
const FIRST_ANSWER_MS = 500

let known: boolean | undefined
let askedAt = 0
let asking: Promise<void> | undefined

export async function hasPublishedPosts(): Promise<boolean> {
  if (!asking && (known === undefined || Date.now() - askedAt >= FRESH_MS)) asking = ask()
  if (known !== undefined) return known

  let timer: ReturnType<typeof setTimeout> | undefined
  await Promise.race([
    asking,
    new Promise<void>((resolve) => {
      timer = setTimeout(resolve, FIRST_ANSWER_MS)
    }),
  ])
  clearTimeout(timer)
  // Too slow: no page waits for it again, and the answer counts when it arrives
  known ??= false
  return known
}

/** Never rejects: on a failure the last answer stands */
async function ask() {
  try {
    const { total } = await withDeadline((signal) => trpc.web.posts.list.query({ page: 1, limit: 1 }, { signal }))
    known = total > 0
  } catch (error) {
    logFailure("Failed to ask for published posts:", error)
    known ??= false
  } finally {
    askedAt = Date.now()
    asking = undefined
  }
}
