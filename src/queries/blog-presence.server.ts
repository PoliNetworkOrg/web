import { trpc } from "@/lib/backend.server"
import { logFailure, withDeadline } from "@/queries/posts.server"

/**
 * Whether at least one post is published, which is when the navigation shows the blog. Every page asks, so the answer
 * is kept: it is given at once and asked again in the background when it is old.
 */

const FRESH_MS = 60_000
/** Nobody asked for this long: the answer may be about another day, so it is worth waiting for a new one */
const STALE_MS = 10 * 60_000
/** How long the pages wait for the first answer, or for the one that replaces a stale one */
const ANSWER_WAIT_MS = 500

let known: boolean | undefined
let askedAt = 0
let asking: Promise<void> | undefined

export async function hasPublishedPosts(): Promise<boolean> {
  const age = Date.now() - askedAt
  if (!asking && (known === undefined || age >= FRESH_MS)) asking = ask()
  if (known !== undefined && age < STALE_MS) return known

  let timer: ReturnType<typeof setTimeout> | undefined
  await Promise.race([
    asking,
    new Promise<void>((resolve) => {
      timer = setTimeout(resolve, ANSWER_WAIT_MS)
    }),
  ])
  clearTimeout(timer)
  // Too slow: no page waits for it again, and the answer counts when it arrives
  known ??= false
  askedAt = Math.max(askedAt, Date.now() - FRESH_MS)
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
