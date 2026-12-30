import type { ReactNode } from "react"
import { useTranslations } from "use-intl"
import { Image } from "@/components/image"
import { SECTION_LEAD } from "@/components/layout/page"
import { Badge } from "@/components/ui/badge"
import type { Article } from "@/lib/articles"
import { cn } from "@/lib/utils"
import { ArticleBody } from "./article-body"
import { ArticleByline } from "./article-byline"
import { ARTICLE_COLUMN, ARTICLE_IMAGE_SIZES, ARTICLE_MAIN } from "./layout"

/** The shapes a cover can have: a taller one would fill a phone's screen, a wider one would be a stripe */
const COVER_RATIO = { min: 4 / 3, max: 21 / 9 }

type ArticleViewProps = {
  article: Article
  /** Above the article */
  banner?: ReactNode
  /** Next to the author and the date */
  actions?: ReactNode
}

/** An article: the published one and the preview of a draft, which can lack any of its texts, are the same page. */
export function ArticleView({ article, banner, actions }: ArticleViewProps) {
  const t = useTranslations("blog")
  const { title, summary, cover, tags, body } = article
  return (
    <main className={ARTICLE_MAIN}>
      <article className={cn(ARTICLE_COLUMN, "gap-10")}>
        {banner}
        <header className="flex flex-col gap-6">
          <h1 className="typo-display-fluid-medium wrap-anywhere hyphens-auto text-balance text-text-primary">
            {title || t("preview.untitled")}
          </h1>
          {summary && <p className={cn(SECTION_LEAD, "wrap-anywhere text-text-primary")}>{summary}</p>}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <ArticleByline {...article} />
            {actions}
          </div>
          {tags.length > 0 && (
            <ul aria-label={t("tags")} className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <li key={tag.slug} className="max-w-full">
                  <Badge className="wrap-anywhere shrink">{tag.name}</Badge>
                </li>
              ))}
            </ul>
          )}
        </header>
        {cover && (
          <Image
            src={cover.image}
            alt={cover.alt}
            priority
            sizes={ARTICLE_IMAGE_SIZES}
            style={{
              aspectRatio: Math.min(Math.max(cover.image.width / cover.image.height, COVER_RATIO.min), COVER_RATIO.max),
            }}
            className="h-auto w-full rounded-rectangles object-cover"
          />
        )}
        {body.blocks.length > 0 ? (
          <ArticleBody body={body} />
        ) : (
          <p className="typo-body-large text-slate-600 dark:text-slate-300">{t("preview.noBody")}</p>
        )}
      </article>
    </main>
  )
}
