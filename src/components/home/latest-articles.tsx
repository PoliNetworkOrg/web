import { FiArrowUpRight } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { ArticleCard, ArticleGrid } from "@/components/blog/article-card"
import { CardDeck } from "@/components/card-deck"
import { CONTAINER } from "@/components/layout/page"
import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"
import { type ArticleCardData, blogPath } from "@/lib/articles"
import { cn } from "@/lib/utils"

/** Fewer than three cards keep their width, in the middle of the page */
const COLUMNS: Record<number, string> = {
  1: "mx-auto max-w-sm lg:grid-cols-1",
  2: "mx-auto max-w-3xl lg:grid-cols-2",
}

/** `articles`: the latest three (see `fetchLatestArticles`). Without any there is no section. */
export function LatestArticles({ articles }: { articles: ArticleCardData[] }) {
  const t = useTranslations("blog.home")
  if (articles.length === 0) return null
  return (
    <section
      aria-labelledby="home-blog"
      className={cn(CONTAINER, "flex flex-col items-center gap-10 py-14 sm:py-24 xl:py-32")}
    >
      <h2 id="home-blog" className="typo-display-fluid-extralarge text-center text-gradient-grey">
        {t("title")}
      </h2>

      <div className="w-full min-w-0">
        {/* Two cards fit next to each other from `sm`; the deck would show one at a time, as wide as the page */}
        <ArticleGrid
          articles={articles}
          heading="h3"
          className={cn("hidden lg:grid", articles.length === 2 && "sm:grid", COLUMNS[articles.length])}
        />
        <CardDeck
          items={articles}
          getKey={(article) => article.slug}
          render={(article) => <ArticleCard article={article} heading="h3" />}
          className={cn("lg:hidden", articles.length === 1 && "mx-auto max-w-lg", articles.length === 2 && "sm:hidden")}
        />
      </div>

      <Button variant="primary" size="lg" asChild>
        <Link href={blogPath()}>
          {t("cta")}
          <FiArrowUpRight className="nudge-out" />
        </Link>
      </Button>
    </section>
  )
}
