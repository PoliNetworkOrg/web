import { useTranslations } from "use-intl"
import { Glass } from "@/components/glass"
import { Image } from "@/components/image"
import { Link } from "@/components/link"
import { type ArticleCardData, articlePath } from "@/lib/articles"
import { cn } from "@/lib/utils"
import { ArticleByline } from "./article-byline"
import { ArticleTags } from "./article-tags"

type ArticleCardProps = {
  article: ArticleCardData
  /** The level of the title, under the heading of the section the card is in */
  heading?: "h2" | "h3"
  /** Loads the cover right away, for a card visible when the page opens */
  priority?: boolean
}

/** An article in a list: the whole card opens it, except its tags, which open their list */
export function ArticleCard({ article, heading: Heading = "h2", priority }: ArticleCardProps) {
  const { slug, title, summary, cover } = article
  return (
    <Glass className="relative flex h-full flex-col overflow-hidden rounded-rectangles border-white/50 bg-background-blur p-0 transition-transform has-[h2>a:active,h3>a:active]:scale-[0.98] has-[h2>a:focus-visible,h3>a:focus-visible]:ring-2 has-[h2>a:focus-visible,h3>a:focus-visible]:ring-blue-secondary max-md:bg-surface/65 max-md:backdrop-blur-none dark:max-md:bg-surface/55">
      {cover ? (
        <Image
          src={cover.image}
          alt={cover.alt}
          priority={priority}
          sizes="(min-width: 64rem) 24rem, (min-width: 40rem) 45vw, calc(100vw - 3rem)"
          className="aspect-video h-auto w-full object-cover"
        />
      ) : (
        // The site's mark where the cover would be, so the cards of a row stay alike
        <div className="flex aspect-video w-full items-center justify-center bg-linear-to-br from-blue-secondary to-blue-primary">
          <Image src="/logo.svg" alt="" width={72} height={72} className="size-18 rounded-full ring-4 ring-white/80" />
        </div>
      )}
      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <Heading className="typo-headline-extrasmall wrap-anywhere hyphens-auto text-pretty text-text-primary">
          <Link href={articlePath(slug)} className="outline-none after:absolute after:inset-0">
            {title}
          </Link>
        </Heading>
        <p className="typo-body-medium wrap-anywhere line-clamp-3 text-slate-600 dark:text-slate-300">{summary}</p>
        <ArticleByline {...article} updatedAt={null} className="mt-auto gap-x-4 pt-2" />
        <ArticleTags tags={article.tags} className="relative z-10" />
      </div>
    </Glass>
  )
}

/** Cards in one column on phones, then two and three */
export function ArticleGrid({
  articles,
  heading,
  priority,
  className,
}: {
  articles: ArticleCardData[]
  heading?: ArticleCardProps["heading"]
  priority?: boolean
  className?: string
}) {
  const t = useTranslations("blog.list")
  return (
    <ul aria-label={t("articles")} className={cn("grid gap-6 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {articles.map((article, index) => (
        <li key={article.slug} className="min-w-0">
          <ArticleCard article={article} heading={heading} priority={priority && index === 0} />
        </li>
      ))}
    </ul>
  )
}
