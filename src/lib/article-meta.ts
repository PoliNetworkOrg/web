import type { Locale } from "@/i18n/config"
import { localizePath } from "@/i18n/config"
import { type ArticleSummary, articlePath } from "@/lib/articles"
import { pageMeta } from "@/lib/seo"

/** The picture of the blog, and of an article without a cover: a file in `public/` */
const BLOG_IMAGE_PATH = "/blog_meta.png"

type Published = ArticleSummary & { slug: string; publishedAt: string; authorName: string }

/** Previews need absolute addresses; `origin` is the site's, which the root route loads */
const absolute = (path: string, origin: string | undefined) => (origin ? new URL(path, origin).href : path)

/** The site's origin from a route's `matches`: the first is the root's, and only its loader has it */
export const siteOrigin = (matches: readonly { loaderData?: unknown }[]) =>
  (matches[0]?.loaderData as { origin?: string } | undefined)?.origin

export function blogImage(origin: string | undefined, alt: string) {
  return { url: absolute(BLOG_IMAGE_PATH, origin), width: 1200, height: 630, alt }
}

/**
 * The `head` of an article: what a link preview shows of it, and the `BlogPosting` search engines read. `article:tag`,
 * which is repeated, is not here: the router keeps one `meta` per property, so the page draws those itself.
 */
export function articleHead(
  article: Published,
  { origin, locale, imageAlt }: { origin: string | undefined; locale: Locale; imageAlt: string }
) {
  const { title, summary, cover, authorName, publishedAt, updatedAt, tags } = article
  // The cover's copy for previews has the same size as the blog's own picture
  const fallback = blogImage(origin, imageAlt)
  const image = cover ? { ...fallback, url: absolute(cover.linkPreviewUrl, origin), alt: cover.alt } : fallback
  const url = absolute(localizePath(articlePath(article.slug), locale), origin)
  const posting = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description: summary,
    image: [image.url],
    datePublished: publishedAt,
    dateModified: updatedAt ?? publishedAt,
    inLanguage: locale,
    url,
    mainEntityOfPage: url,
    keywords: tags.length > 0 ? tags.map((tag) => tag.name) : undefined,
    author: { "@type": "Person", name: authorName },
    publisher: {
      "@type": "Organization",
      "@id": absolute("/#organization", origin),
      name: "PoliNetwork APS",
      url: absolute("/", origin),
      logo: absolute("/polinetwork_meta.png", origin),
    },
  }
  return {
    meta: [
      ...pageMeta({ title, description: summary, image, type: "article" }),
      { property: "article:published_time", content: publishedAt },
      ...(updatedAt ? [{ property: "article:modified_time", content: updatedAt }] : []),
    ],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(posting).replaceAll("<", "\\u003c") }],
  }
}
