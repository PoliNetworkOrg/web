import { useTranslations } from "use-intl"
import { Link } from "@/components/link"
import { Badge } from "@/components/ui/badge"
import { blogPath } from "@/lib/articles"
import { cn } from "@/lib/utils"

/** The tags of an article, each leading to the articles that have it */
export function ArticleTags({ tags, className }: { tags: { slug: string; name: string }[]; className?: string }) {
  const t = useTranslations("blog")
  if (tags.length === 0) return null
  return (
    <ul aria-label={t("tags")} className={cn("flex flex-wrap gap-2", className)}>
      {tags.map((tag) => (
        <li key={tag.slug} className="max-w-full">
          <Link
            href={blogPath({ tag: tag.slug })}
            className="flex rounded-full outline-none focus-visible:ring-2 focus-visible:ring-blue-secondary"
          >
            <Badge className="wrap-anywhere shrink transition-colors hover:bg-button-primary">{tag.name}</Badge>
          </Link>
        </li>
      ))}
    </ul>
  )
}
