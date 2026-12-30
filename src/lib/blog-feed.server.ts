import { type Locale, localizePath } from "@/i18n/config"
import { parseArticleBody } from "@/lib/article-body.server"
import { articleHtml } from "@/lib/article-html.server"
import { articlePath, articleSummary, blogPath, feedPath } from "@/lib/articles"
import { cdata, escapeXml } from "@/lib/xml"
import type { ApiOutput } from "@/types"

type Feed = {
  posts: ApiOutput["web"]["posts"]["get"][]
  locale: Locale
  title: string
  description: string
  siteUrl: URL
}

/** RSS 2.0 with the full text of each article, in one language */
export function blogFeed({ posts, locale, title, description, siteUrl }: Feed) {
  const address = (path: string) => new URL(localizePath(path, locale), siteUrl).href
  const element = (name: string, value: string) => `<${name}>${escapeXml(value)}</${name}>`
  /** RSS dates are those of RFC 822 */
  const date = (at: string) => new Date(at).toUTCString()

  const items = posts.map((post) => {
    const article = articleSummary(post, locale)
    const body = parseArticleBody(locale === "en" ? post.bodyEn : post.bodyIt, {
      images: post.images,
      siteOrigin: siteUrl.origin,
    })
    const cover = article.cover
      ? `<figure><img src="${escapeXml(new URL(article.cover.image.src, siteUrl).href)}" alt="${escapeXml(article.cover.alt)}"></figure>\n`
      : ""
    const link = address(articlePath(post.slug))
    return [
      "<item>",
      element("title", article.title),
      element("link", link),
      // Not the address: an article that moves must not show up as a new one
      `<guid isPermaLink="false">${escapeXml(`tag:${siteUrl.hostname},2026:blog/${locale}/${post.id}`)}</guid>`,
      element("pubDate", date(post.publishedAt)),
      element("dc:creator", post.authorName),
      ...article.tags.map((tag) => element("category", tag.name)),
      // Readers take a description for HTML, and the summary is plain text
      element("description", escapeXml(article.summary)),
      `<content:encoded>${cdata(cover + articleHtml(body, { siteUrl, locale }))}</content:encoded>`,
      "</item>",
    ].join("\n")
  })

  const updated = posts.map((post) => post.updatedAt).sort()
  const latest = updated.at(-1)
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/">',
    "<channel>",
    element("title", title),
    element("link", address(blogPath())),
    element("description", description),
    element("language", locale),
    `<atom:link href="${escapeXml(address(feedPath))}" rel="self" type="application/rss+xml"/>`,
    ...(latest ? [element("lastBuildDate", date(latest))] : []),
    ...items,
    "</channel>",
    "</rss>",
    "",
  ].join("\n")
}
