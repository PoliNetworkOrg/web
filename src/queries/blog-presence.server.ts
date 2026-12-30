import type { Locale } from "@/i18n/config"
import { trpc } from "@/lib/backend.server"
import { articleCard, logFailure, withDeadline } from "@/queries/posts.server"
import type { ApiOutput } from "@/types"

/**
 * Whether at least one post is published, which is when the navigation shows the blog, and the latest ones, which the
 * home page shows. Every page asks, so the answer is kept: it is given at once and asked again in the background when
 * it is old.
 */

const FRESH_MS = 60_000
/** Nobody asked for this long: the answer may be about another day, so it is worth waiting for a new one */
const STALE_MS = 10 * 60_000
/** How long the pages wait for the first answer, or for the one that replaces a stale one */
const ANSWER_WAIT_MS = 500
const LATEST_COUNT = 3

let known: boolean | undefined
let latest: ApiOutput["web"]["posts"]["list"]["items"] = []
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

/** The latest posts as their cards show them: none while there are none, or while the backend doesn't answer */
export async function latestArticles(locale: Locale) {
  await hasPublishedPosts()
  return latest.map((post) => articleCard(post, locale))
}

/** Never rejects: on a failure the navigation's last answer stands, and the latest posts are dropped */
async function ask() {
  try {
    const { items, total } = await withDeadline((signal) =>
      trpc.web.posts.list.query({ page: 1, limit: LATEST_COUNT }, { signal })
    )
    known = total > 0
    latest = items
  } catch (error) {
    logFailure("Failed to ask for published posts:", error)
    known ??= false
    latest = []
  } finally {
    askedAt = Date.now()
    asking = undefined
  }
}
