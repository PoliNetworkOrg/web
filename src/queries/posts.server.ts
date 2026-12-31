import { TRPCClientError } from "@trpc/client"
import type { Locale } from "@/i18n/config"
import { parseArticleBody } from "@/lib/article-body.server"
import {
  type Article,
  type ArticleCardData,
  articleSummary,
  BLOG_PAGE_SIZE,
  isPostSlug,
  type PostPreview,
} from "@/lib/articles"
import { trpc } from "@/lib/backend.server"
import { SITE_URL } from "@/lib/site.server"
import type { ApiError } from "@/types"

const POSTS_TIMEOUT_MS = 15_000
/** The other articles are an extra at the end of one: they never hold it back for long */
const RELATED_TIMEOUT_MS = 2_000
const RELATED_COUNT = 3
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

type ListOptions = { tag?: string; page?: number; limit?: number; timeout?: number }

/** Published posts, the newest first, as their cards show them. Throws when the backend doesn't answer. */
export async function listArticles(
  locale: Locale,
  { tag, page = 1, limit = BLOG_PAGE_SIZE, timeout }: ListOptions = {}
) {
  const { items, total } = await withDeadline(
    (signal) => trpc.web.posts.list.query({ tag, page, limit }, { signal }),
    timeout
  )
  const articles: ArticleCardData[] = items.map((post) => {
    const { slug, publishedAt, authorName } = post
    return { ...articleSummary(post, locale), slug, publishedAt, authorName }
  })
  return { items: articles, total }
}

export type BlogPage =
  | {
      unavailable: false
      /** The tags with published posts */
      tags: { slug: string; name: string }[]
      /** The tag the list is filtered by: null for all the posts, also when the one asked for doesn't exist */
      tag: string | null
      items: ArticleCardData[]
      total: number
    }
  | { unavailable: true }

/** A page of `/blog` */
export async function getBlogPage(locale: Locale, { tag, page }: { tag?: string; page: number }): Promise<BlogPage> {
  try {
    const tagsQuery = withDeadline((signal) => trpc.web.posts.tags.published.query(undefined, { signal }))
    const list = async (active?: string) => ({
      active: active ?? null,
      ...(await listArticles(locale, { tag: active, page })),
    })
    // The backend lists nothing for a tag it doesn't know: whether it does is asked first
    const listQuery =
      tag === undefined ? list() : tagsQuery.then((tags) => list(tags.find(({ slug }) => slug === tag)?.slug))
    const [tags, { active, items, total }] = await Promise.all([tagsQuery, listQuery])
    return {
      unavailable: false,
      tags: tags
        .map((t) => ({ slug: t.slug, name: locale === "en" ? t.nameEn : t.nameIt }))
        .sort((a, b) => a.name.localeCompare(b.name, locale)),
      tag: active,
      items,
      total,
    }
  } catch (error) {
    logFailure("Failed to fetch the list of posts:", error)
    return { unavailable: true }
  }
}

/**
 * A few other articles to read after one: the ones sharing a tag with it first, then the newest. A list that can't be
 * read only takes its own articles away.
 */
export async function getRelatedArticles(
  { slug, tags }: { slug: string; tags: { slug: string }[] },
  locale: Locale
): Promise<ArticleCardData[]> {
  const read = async (tag?: string) => {
    try {
      // One more than needed: the article itself is among them
      const list = await listArticles(locale, { limit: RELATED_COUNT + 1, timeout: RELATED_TIMEOUT_MS, tag })
      return list.items
    } catch (error) {
      logFailure("Failed to fetch the related posts:", error)
      return []
    }
  }
  const [latest, tagged] = await Promise.all([read(), Promise.all(tags.map((tag) => read(tag.slug)))])
  const sameTag = tagged.flat().sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  const others = new Map([...sameTag, ...latest].map((article) => [article.slug, article]))
  others.delete(slug)
  return [...others.values()].slice(0, RELATED_COUNT)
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
  if (isMissingPost(error)) return { article: null, unavailable: false }
  logFailure("Failed to fetch a post:", error)
  return { article: null, unavailable: true }
}

export function isMissingPost(error: unknown) {
  const data = error instanceof TRPCClientError ? (error.data as Partial<ApiError["data"]> | undefined) : undefined
  return !!data && "reason" in data && data.reason === "POST_NOT_FOUND"
}

export function logFailure(message: string, error: unknown) {
  const data = error instanceof TRPCClientError ? (error.data as Partial<ApiError["data"]> | undefined) : undefined
  console.error(message, data?.code ?? (error instanceof Error ? error.name : "unknown error"))
}

/** Races the whole query, including token acquisition, which may not respond to the abort signal. */
export async function withDeadline<T>(
  query: (signal: AbortSignal) => Promise<T>,
  timeout = POSTS_TIMEOUT_MS
): Promise<T> {
  const controller = new AbortController()
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const deadline = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        const error = new DOMException("Fetching the post timed out", "TimeoutError")
        controller.abort(error)
        reject(error)
      }, timeout)
    })
    return await Promise.race([query(controller.signal), deadline])
  } finally {
    clearTimeout(timer)
    // One request that fails ends the query while others may still be running, with no deadline left to stop them
    controller.abort()
  }
}
