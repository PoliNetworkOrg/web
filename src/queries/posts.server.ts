import { TRPCClientError } from "@trpc/client"
import type { Locale } from "@/i18n/config"
import { parseArticleBody } from "@/lib/article-body.server"
import { type Article, articleSummary, isPostSlug, type PostPreview } from "@/lib/articles"
import { trpc } from "@/lib/backend.server"
import { SITE_URL } from "@/lib/site.server"
import type { ApiError } from "@/types"

const POSTS_TIMEOUT_MS = 15_000
/** The longest token the backend takes */
const TOKEN_MAX_LENGTH = 200

/** `unavailable`: the backend didn't answer, which says nothing about whether the post exists */
type Missing = { article: null; unavailable: boolean }
type PublishedArticle = Article & {
  slug: string
  publishedAt: string
  authorName: string
  /** The article's short link in this language, only for sharing it: the site's own links use its address */
  shortUrl: string | null
}
export type ArticleResult = { article: PublishedArticle } | Missing
export type ArticlePreviewResult =
  | { article: Article; missing: Pick<PostPreview, "missing" | "missingAlts"> }
  | (Missing & { missing?: undefined })

/** The published post at `slug`, or at the address it moved to: then `slug` in the article is the current one. */
export async function getArticle(slug: string, locale: Locale): Promise<ArticleResult> {
  if (!isPostSlug(slug)) return { article: null, unavailable: false }
  try {
    const post = await withDeadline((signal) => trpc.web.posts.get.query({ slug }, { signal }))
    // Named one by one: what the summary leaves nullable for the drafts, a published post has
    const { publishedAt, authorName } = post
    const shortUrl = locale === "en" ? post.shortUrlEn : post.shortUrlIt
    return {
      article: {
        ...articleSummary(post, locale),
        slug: post.slug,
        publishedAt,
        authorName,
        shortUrl,
        body: body(post, locale),
      },
    }
  } catch (error) {
    return missing(error)
  }
}

/** The draft a preview link shows */
export async function getArticlePreview(token: string, locale: Locale): Promise<ArticlePreviewResult> {
  if (!token || token.length > TOKEN_MAX_LENGTH) return { article: null, unavailable: false }
  try {
    const post = await withDeadline((signal) => trpc.web.posts.preview.query({ token }, { signal }))
    return {
      article: { ...articleSummary(post, locale), body: body(post, locale) },
      missing: { missing: post.missing, missingAlts: post.missingAlts },
    }
  } catch (error) {
    return missing(error)
  }
}

function body(post: Pick<PostPreview, "bodyIt" | "bodyEn" | "images">, locale: Locale) {
  return parseArticleBody(locale === "en" ? post.bodyEn : post.bodyIt, {
    images: post.images,
    siteOrigin: SITE_URL.origin,
  })
}

/**
 * Only the backend's own `POST_NOT_FOUND` means that the post isn't there: one that doesn't have the blog yet answers
 * NOT_FOUND too, for the procedure. The error itself is never logged: it holds the address that was called, and a
 * preview's token is in it.
 */
function missing(error: unknown): Missing {
  const data = error instanceof TRPCClientError ? (error.data as Partial<ApiError["data"]> | undefined) : undefined
  if (data && "reason" in data && data.reason === "POST_NOT_FOUND") return { article: null, unavailable: false }
  console.error("Failed to fetch a post:", data?.code ?? (error instanceof Error ? error.name : "unknown error"))
  return { article: null, unavailable: true }
}

/** Races the whole query, including token acquisition, which may not respond to the abort signal. */
async function withDeadline<T>(query: (signal: AbortSignal) => Promise<T>): Promise<T> {
  const controller = new AbortController()
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const deadline = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        const error = new DOMException("Fetching the post timed out", "TimeoutError")
        controller.abort(error)
        reject(error)
      }, POSTS_TIMEOUT_MS)
    })
    return await Promise.race([query(controller.signal), deadline])
  } finally {
    clearTimeout(timer)
  }
}
