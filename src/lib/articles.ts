import type { StaticImage } from "@/components/image"
import { type Locale, localizePath } from "@/i18n/config"
import type { ApiOutput } from "@/types"

/**
 * The blog's articles as the pages show them: in one language, with the body already read from its Markdown (see
 * `article-body.server.ts`), so neither the other language nor a Markdown parser reaches the browser.
 */

type PublicPost = ApiOutput["web"]["posts"]["get"]
export type PostPreview = ApiOutput["web"]["posts"]["preview"]
export type PostImage = PublicPost["images"][number]
/** What a published post and the preview of a draft have in common, without the body */
type PostSummary = Omit<PublicPost | PostPreview, "bodyIt" | "bodyEn" | "shortUrlIt" | "shortUrlEn" | "images">

/** The page of a draft, `/blog/anteprima/<token>`: the backend refuses this slug for a post */
export const PREVIEW_SLUG = "anteprima"

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const SLUG_MAX_LENGTH = 100

/** Whether a post can have this address: anything else is a missing page without asking the backend */
export function isPostSlug(slug: string) {
  return slug.length <= SLUG_MAX_LENGTH && SLUG.test(slug) && slug !== PREVIEW_SLUG
}

export const articlePath = (slug: string) => `/blog/${slug}`

/** The RSS feed, in the language of its address: see `localizePath` */
export const feedPath = "/blog/feed.xml"

/** The `<link>` that tells feed readers where the blog's feed is */
export const feedLink = (locale: Locale, title: string) => ({
  rel: "alternate",
  type: "application/rss+xml",
  title,
  href: localizePath(feedPath, locale),
})

/** Posts on a page of `/blog`; the backend takes at most 50 */
export const BLOG_PAGE_SIZE = 12

/** The list of the articles, of one tag or of all of them: page 1 has no `?page` */
export function blogPath({ tag, page = 1 }: { tag?: string; page?: number } = {}) {
  const search = new URLSearchParams()
  if (tag) search.set("tag", tag)
  if (page > 1) search.set("page", String(page))
  return search.size > 0 ? `/blog?${search}` : "/blog"
}

export type ArticleInline =
  | { type: "text"; value: string }
  | { type: "strong" | "emphasis" | "delete"; children: ArticleInline[] }
  | { type: "code"; value: string }
  | { type: "break" }
  /** `page` is a page of the site, in the reader's language; `external` another site; `plain` anything else */
  | { type: "link"; kind: "page" | "external" | "plain"; href: string; children: ArticleInline[] }
  | { type: "image"; image: StaticImage; alt: string }
  /** The `reference`th mention of a note: the note links back to each */
  | { type: "noteReference"; number: number; reference: number }

export type ArticleListItem = { checked: boolean | null; blocks: ArticleBlock[] }

export type ArticleBlock =
  | { type: "paragraph"; children: ArticleInline[] }
  | { type: "heading"; level: 2 | 3 | 4 | 5 | 6; id: string; text: string; children: ArticleInline[] }
  /** `loose`: its items are paragraphs apart from each other, not lines */
  | { type: "list"; start: number | null; loose: boolean; items: ArticleListItem[] }
  | { type: "quote"; blocks: ArticleBlock[] }
  | { type: "code"; value: string }
  | { type: "table"; align: ("left" | "right" | "center" | null)[]; head: ArticleInline[][]; rows: ArticleInline[][][] }
  /** An image on its own, with its caption; `link` when the image is one */
  | {
      type: "figure"
      image: StaticImage
      alt: string
      caption: string | null
      link: { kind: "page" | "external" | "plain"; href: string } | null
    }
  | { type: "divider" }

export type ArticleNote = { number: number; references: number; blocks: ArticleBlock[] }
export type ArticleBody = { blocks: ArticleBlock[]; notes: ArticleNote[] }

/** An uploaded image as `Image` takes it: its copies in the `srcset`, the size it has as the space to reserve. */
export function articleImage({ width, height, copies }: PostImage): StaticImage {
  return {
    src: copies.at(-1)?.url ?? "",
    width,
    height,
    srcSet: copies.map((copy) => ({ src: copy.url, width: copy.width })),
  }
}

/**
 * A post without its body, in `locale`. A text missing in that language stays empty instead of falling back to the
 * other: published posts have both, and whoever previews a draft is looking for what is missing.
 */
export function articleSummary(post: PostSummary, locale: Locale) {
  const english = locale === "en"
  return {
    slug: post.slug,
    title: english ? post.titleEn : post.titleIt,
    summary: english ? post.summaryEn : post.summaryIt,
    cover: post.cover && {
      image: articleImage(post.cover.image),
      alt: english ? post.cover.altEn : post.cover.altIt,
      /** The 1200×630 copy, for link previews */
      linkPreviewUrl: post.cover.image.linkPreviewUrl,
    },
    tags: post.tags.map((tag) => ({ slug: tag.slug, name: english ? tag.nameEn : tag.nameIt })),
    authorName: post.authorName,
    publishedAt: post.publishedAt,
    /** Null for a post that was never updated */
    updatedAt: post.publishedAt !== null && post.updatedAt !== post.publishedAt ? post.updatedAt : null,
    readingMinutes: english ? post.readingMinutesEn : post.readingMinutesIt,
  }
}

export type ArticleSummary = ReturnType<typeof articleSummary>
export type Article = ArticleSummary & { body: ArticleBody }
/** What a card of a published article shows: see `ArticleCard` */
export type ArticleCardData = ArticleSummary & { slug: string; publishedAt: string; authorName: string }
