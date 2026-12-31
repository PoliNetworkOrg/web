import type { Locale } from "@/i18n/config"
import { localizePath } from "@/i18n/config"
import type { ArticleBlock, ArticleBody, ArticleInline } from "@/lib/articles"
import { escapeXml } from "@/lib/xml"

/**
 * An article's body as plain HTML, for feed readers: no styles or scripts, and every address absolute, since it is read
 * away from the site. It is made from what `parseArticleBody` kept, so it holds nothing the page wouldn't show.
 */
export function articleHtml({ blocks, notes }: ArticleBody, { siteUrl, locale }: { siteUrl: URL; locale: Locale }) {
  /** A link to a page of the site leads to the feed's language, as it does on the page */
  const address = (href: string, kind?: "page" | "external" | "plain") =>
    escapeXml(new URL(kind === "page" ? localizePath(href, locale) : href, siteUrl).href)

  const image = (src: string, alt: string) => `<img src="${address(src)}" alt="${escapeXml(alt)}">`

  const inlines = (nodes: ArticleInline[]): string => nodes.map(inline).join("")

  function inline(node: ArticleInline): string {
    switch (node.type) {
      case "text":
        return escapeXml(node.value)
      case "strong":
        return `<strong>${inlines(node.children)}</strong>`
      case "emphasis":
        return `<em>${inlines(node.children)}</em>`
      case "delete":
        return `<del>${inlines(node.children)}</del>`
      case "code":
        return `<code>${escapeXml(node.value)}</code>`
      case "break":
        return "<br>"
      case "link":
        return `<a href="${address(node.href, node.kind)}">${inlines(node.children)}</a>`
      case "image":
        return image(node.image.src, node.alt)
      case "noteReference":
        return `<sup>${node.number}</sup>`
    }
  }

  const all = (items: ArticleBlock[], tight?: boolean): string => items.map((item) => block(item, tight)).join("\n")

  function block(node: ArticleBlock, tight?: boolean): string {
    switch (node.type) {
      case "paragraph":
        return tight ? inlines(node.children) : `<p>${inlines(node.children)}</p>`
      case "heading":
        return `<h${node.level}>${inlines(node.children)}</h${node.level}>`
      case "list": {
        const items = node.items.map(({ checked, blocks }) => {
          const box = checked === null ? "" : checked ? "\u2611 " : "\u2610 "
          return `<li>${box}${all(blocks, !node.loose)}</li>`
        })
        const tag = node.start === null ? "ul" : "ol"
        const start = node.start === null || node.start === 1 ? "" : ` start="${node.start}"`
        return `<${tag}${start}>\n${items.join("\n")}\n</${tag}>`
      }
      case "quote":
        return `<blockquote>\n${all(node.blocks)}\n</blockquote>`
      case "code":
        return `<pre><code>${escapeXml(node.value)}</code></pre>`
      case "table": {
        const row = (cells: ArticleInline[][], tag: "th" | "td") =>
          `<tr>${cells
            .map((cell, column) => {
              const align = node.align[column]
              return `<${tag}${align ? ` align="${align}"` : ""}>${inlines(cell)}</${tag}>`
            })
            .join("")}</tr>`
        const rows = node.rows.map((cells) => row(cells, "td")).join("\n")
        return `<table>\n<thead>${row(node.head, "th")}</thead>\n<tbody>\n${rows}\n</tbody>\n</table>`
      }
      case "figure": {
        const picture = image(node.image.src, node.alt)
        const linked = node.link ? `<a href="${address(node.link.href, node.link.kind)}">${picture}</a>` : picture
        return `<figure>${linked}${node.caption ? `<figcaption>${escapeXml(node.caption)}</figcaption>` : ""}</figure>`
      }
      case "divider":
        return "<hr>"
    }
  }

  const footnotes = notes.map((note) => `<li>${all(note.blocks)}</li>`).join("\n")
  return all(blocks) + (footnotes ? `\n<hr>\n<ol>\n${footnotes}\n</ol>` : "")
}
