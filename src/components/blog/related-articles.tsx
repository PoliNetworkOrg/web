import { useTranslations } from "use-intl"
import type { ArticleCardData } from "@/lib/articles"
import { ArticleGrid } from "./article-card"

/** What to read next, at the end of an article */
export function RelatedArticles({ articles }: { articles: ArticleCardData[] }) {
  const t = useTranslations("blog.list")
  if (articles.length === 0) return null
  return (
    <section aria-labelledby="blog:related" className="mx-auto mt-20 flex w-full max-w-290 flex-col gap-8">
      {/* A `:` in the id, so no heading of the article can have the same */}
      <h2 id="blog:related" className="typo-headline-medium text-center text-text-primary">
        {t("related")}
      </h2>
      <ArticleGrid articles={articles} heading="h3" />
    </section>
  )
}
