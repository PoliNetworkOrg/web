import { createFileRoute, redirect } from "@tanstack/react-router"
import { useLocale, useTranslations } from "use-intl"
import { ArticleNotice } from "@/components/blog/article-notice"
import { ArticleView } from "@/components/blog/article-view"
import { RelatedArticles } from "@/components/blog/related-articles"
import { ShareButton } from "@/components/blog/share-button"
import { Button } from "@/components/ui/button"
import { translate } from "@/i18n"
import { localizePath } from "@/i18n/config"
import { articlePath } from "@/lib/articles"
import { missingPage, pageMeta } from "@/lib/seo"
import { fetchArticle } from "@/queries/functions"

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params, context }) => {
    const result = await fetchArticle({ data: { slug: params.slug, locale: context.locale } })
    if (!result.article) {
      // An outage is not a missing article: the page says so and offers a retry instead of a 404
      if (result.unavailable) return null
      throw missingPage({ title: translate(context, "blog")("notFound") })
    }
    // The article moved: links already shared and indexed follow it for good, with whatever they carry
    if (result.article.slug !== params.slug) {
      throw redirect({
        to: "/blog/$slug",
        params: { slug: result.article.slug },
        search: true,
        hash: true,
        statusCode: 301,
        // Browsers would keep it for good: an article that takes its old address back would send them round in circles
        headers: { "Cache-Control": "no-cache" },
      })
    }
    return result.article
  },
  head: ({ loaderData: article, match }) => {
    if (article === undefined) return { meta: [] }
    return {
      meta: article
        ? pageMeta({ title: article.title, description: article.summary })
        : pageMeta({ title: translate(match.context, "blog")("unavailable.title"), noindex: true }),
    }
  },
  component: ArticlePage,
})

function ArticlePage() {
  const article = Route.useLoaderData()
  const { slug } = Route.useParams()
  const t = useTranslations("blog.unavailable")
  const locale = useLocale()
  if (!article) {
    return (
      <ArticleNotice
        title={t("title")}
        description={t("description")}
        action={
          <Button asChild>
            <a href={localizePath(articlePath(slug), locale)}>{t("retry")}</a>
          </Button>
        }
      />
    )
  }
  return (
    <ArticleView
      article={article}
      actions={<ShareButton title={article.title} />}
      after={"related" in article && <RelatedArticles articles={article.related} />}
    />
  )
}
