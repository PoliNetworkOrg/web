import { createFileRoute } from "@tanstack/react-router"
import { useLocale, useTranslations } from "use-intl"
import { ArticleNotice } from "@/components/blog/article-notice"
import { ArticleView } from "@/components/blog/article-view"
import { PreviewBanner } from "@/components/blog/preview-banner"
import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"
import { translate } from "@/i18n"
import { localizePath } from "@/i18n/config"
import { articlePath, PREVIEW_SLUG } from "@/lib/articles"
import { DYNAMIC_PAGE_HEADERS, pageMeta } from "@/lib/seo"
import { fetchArticlePreview } from "@/queries/functions"

/** A draft, for whoever has its link. The token in the address is all it takes to read it: it must not leave the page. */
export const Route = createFileRoute("/blog/anteprima/$token")({
  loader: ({ params, context }) => fetchArticlePreview({ data: { token: params.token, locale: context.locale } }),
  // Each visit asks again: the draft changes while it is written, and its link can be revoked. A preload would be shown
  // for half a minute, whatever the times below
  preload: false,
  staleTime: 0,
  gcTime: 0,
  head: ({ loaderData, match }) => {
    const t = translate(match.context, "blog.preview")
    return {
      meta: [
        ...pageMeta({ title: loaderData?.article?.title || t("metaTitle"), noindex: true }),
        // The header below covers the page when it is the first one opened, this one when it is reached from another
        { name: "referrer", content: "no-referrer" },
      ],
    }
  },
  headers: () => ({ ...DYNAMIC_PAGE_HEADERS, "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex" }),
  component: PreviewPage,
})

function PreviewPage() {
  const result = Route.useLoaderData()
  const { token } = Route.useParams()
  const t = useTranslations("blog")
  const locale = useLocale()
  if (result.article) return <ArticleView article={result.article} banner={<PreviewBanner {...result.missing} />} />
  if (result.unavailable) {
    return (
      <ArticleNotice
        title={t("unavailable.title")}
        description={t("unavailable.description")}
        action={
          <Button asChild>
            <a href={localizePath(articlePath(`${PREVIEW_SLUG}/${encodeURIComponent(token)}`), locale)}>
              {t("unavailable.retry")}
            </a>
          </Button>
        }
      />
    )
  }
  return (
    <ArticleNotice
      title={t("preview.expired.title")}
      description={t("preview.expired.description")}
      action={
        <Button asChild>
          <Link href="/">{t("preview.expired.home")}</Link>
        </Button>
      }
    />
  )
}
