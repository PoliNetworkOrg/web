import { createFileRoute } from "@tanstack/react-router"
import { FiArrowLeft, FiArrowRight, FiCloudOff, FiRss } from "react-icons/fi"
import { useLocale, useTranslations } from "use-intl"
import { ArticleGrid } from "@/components/blog/article-card"
import { CONTAINER, CONTENT_MAIN, PAGE_HERO_TOP } from "@/components/layout/page"
import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"
import { Hero } from "@/components/ui/hero"
import { translate } from "@/i18n"
import { localizePath } from "@/i18n/config"
import { blogImage, siteOrigin } from "@/lib/article-meta"
import { BLOG_PAGE_SIZE, blogPath, feedLink, feedPath } from "@/lib/articles"
import { pageMeta } from "@/lib/seo"
import { cn } from "@/lib/utils"
import { fetchBlogPage } from "@/queries/functions"

/** The last page the backend takes */
const PAGE_MAX = 10_000

/** `?tag=2024` is read as a number, and stays one so that the address isn't rewritten with quotes */
type BlogSearch = { tag?: string | number; page?: number }

export const Route = createFileRoute("/blog/")({
  // What can't be read is dropped from the address: the router redirects to what is left
  validateSearch: ({ tag, page }: Record<string, unknown>): BlogSearch => ({
    tag: (typeof tag === "string" || typeof tag === "number") && String(tag).length <= 100 ? tag : undefined,
    page: typeof page === "number" && Number.isInteger(page) && page > 1 ? Math.min(page, PAGE_MAX) : undefined,
  }),
  loaderDeps: ({ search }) => ({
    tag: search.tag === undefined ? undefined : String(search.tag),
    page: search.page ?? 1,
  }),
  loader: async ({ deps, context }) => {
    const result = await fetchBlogPage({ data: { ...deps, locale: context.locale } })
    if (result.unavailable || result.items.length === 0) return result
    // Another page or tag has other articles: each is its own canonical address, which the root route sets
    return { ...result, canonical: blogPath({ tag: result.tag ?? undefined, page: deps.page }) }
  },
  head: ({ loaderData, match, matches }) => {
    const t = translate(match.context, "blog")
    const { tag, tags } = loaderData && !loaderData.unavailable ? loaderData : { tag: null, tags: [] }
    const page = match.loaderDeps.page
    // Each tag and page is an address of its own: the title tells them apart in tabs and search results
    const title = [
      tags.find(({ slug }) => slug === tag)?.name,
      t("list.title"),
      page > 1 ? t("list.pageTitle", { page }) : undefined,
    ]
      .filter(Boolean)
      .join(" · ")
    // Nothing for a search engine to keep on a page that shows no article
    const noindex = loaderData && (loaderData.unavailable || loaderData.items.length === 0)
    const image = blogImage(siteOrigin(matches), t("imageAlt"))
    return {
      meta: pageMeta({ title, description: t("list.description"), noindex, image }),
      links: [feedLink(match.context.locale, t("feed.title"))],
    }
  },
  component: BlogListPage,
})

function BlogListPage() {
  const t = useTranslations("blog.list")
  return (
    <main className={CONTENT_MAIN}>
      <section className={cn(CONTAINER, PAGE_HERO_TOP, "flex flex-col gap-14 md:gap-20")}>
        <div className="flex flex-col items-center gap-4">
          <Hero title={t("title")} description={t("description")} />
          <FeedLink />
        </div>
        <BlogList />
      </section>
    </main>
  )
}

/** A plain link: the feed is a file, not a page the router can open */
function FeedLink() {
  const t = useTranslations("blog.feed")
  const locale = useLocale()
  return (
    <a
      href={localizePath(feedPath, locale)}
      type="application/rss+xml"
      className="typo-label-large press-feedback flex min-h-10 items-center gap-2 rounded-full px-3 text-blue-secondary underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-blue-secondary dark:text-sky-300"
    >
      <FiRss aria-hidden className="size-4" /> {t("link")}
    </a>
  )
}

function BlogList() {
  const result = Route.useLoaderData()
  const { tag, page } = Route.useLoaderDeps()
  const t = useTranslations("blog.list")
  const locale = useLocale()

  if (result.unavailable) {
    return (
      <EmptyState
        icon={FiCloudOff}
        role="alert"
        action={
          // A full load of the same address, also without JavaScript
          <Button asChild>
            <a href={localizePath(blogPath({ tag, page }), locale)}>{t("retry")}</a>
          </Button>
        }
      >
        {t("unavailable")}
      </EmptyState>
    )
  }
  if (result.total === 0) return <EmptyState>{t("empty")}</EmptyState>

  const active = result.tag ?? undefined
  const pages = Math.ceil(result.total / BLOG_PAGE_SIZE)
  return (
    <div className="flex flex-col gap-10">
      {result.tags.length > 0 && (
        <nav aria-label={t("filters")}>
          <ul className="flex flex-wrap justify-center gap-2">
            {[{ slug: undefined, name: t("all") }, ...result.tags].map(({ slug, name }) => (
              <li key={slug ?? ""} className="max-w-full">
                <Link
                  href={blogPath({ tag: slug })}
                  aria-current={slug === active ? "page" : undefined}
                  className={cn(
                    "typo-label-large wrap-anywhere press-feedback flex min-h-10 items-center rounded-full border border-white/60 px-4 py-2 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-blue-secondary dark:border-white/15",
                    slug === active
                      ? "bg-blue-secondary text-text-accent-darkbg"
                      : "bg-background-blur text-text-primary hover:bg-button-primary hover:text-text-accent-lightbg"
                  )}
                >
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {result.items.length > 0 ? (
        <ArticleGrid articles={result.items} priority />
      ) : (
        <EmptyState
          action={
            <Button asChild>
              <Link href={blogPath({ tag: active })}>{t("firstPage")}</Link>
            </Button>
          }
        >
          {t("past")}
        </EmptyState>
      )}
      {result.items.length > 0 && pages > 1 && <Pagination tag={active} page={page} pages={pages} />}
    </div>
  )
}

function Pagination({ tag, page, pages }: { tag?: string; page: number; pages: number }) {
  const t = useTranslations("blog.list")
  return (
    <nav aria-label={t("pages")} className="grid grid-cols-2 items-center gap-4 sm:grid-cols-[1fr_auto_1fr]">
      <div className="justify-self-start max-sm:order-2">
        {page > 1 && (
          <Button variant="secondary" size="lg" asChild>
            <Link href={blogPath({ tag, page: page - 1 })} rel="prev">
              <FiArrowLeft aria-hidden className="nudge-left" /> {t("previous")}
            </Link>
          </Button>
        )}
      </div>
      <p className="typo-body-medium text-center text-slate-600 max-sm:col-span-2 dark:text-slate-300">
        {t("page", { page, pages })}
      </p>
      <div className="justify-self-end max-sm:order-3">
        {page < pages && (
          <Button variant="secondary" size="lg" asChild>
            <Link href={blogPath({ tag, page: page + 1 })} rel="next">
              {t("next")} <FiArrowRight aria-hidden className="nudge-right" />
            </Link>
          </Button>
        )}
      </div>
    </nav>
  )
}
