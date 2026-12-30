import { useFormatter, useTranslations } from "use-intl"
import type { ArticleSummary } from "@/lib/articles"
import { cn } from "@/lib/utils"

type BylineProps = Pick<ArticleSummary, "authorName" | "publishedAt" | "updatedAt" | "readingMinutes"> & {
  className?: string
}

/** Who wrote an article and when, and how long it takes to read. A draft has only some of it. */
export function ArticleByline({ authorName, publishedAt, updatedAt, readingMinutes, className }: BylineProps) {
  const t = useTranslations("blog.byline")
  return (
    <ul
      className={cn(
        "typo-body-medium wrap-anywhere flex flex-wrap gap-x-5 gap-y-1 text-slate-600 dark:text-slate-300",
        className
      )}
    >
      {authorName && <li>{t("author", { name: authorName })}</li>}
      {publishedAt && (
        <li>
          <Day at={publishedAt} />
        </li>
      )}
      {updatedAt && (
        <li>
          {t("updated")} <Day at={updatedAt} />
        </li>
      )}
      <li>{t("readingTime", { minutes: readingMinutes })}</li>
    </ul>
  )
}

function Day({ at }: { at: string }) {
  const format = useFormatter()
  return <time dateTime={at}>{format.dateTime(new Date(at), { dateStyle: "long" })}</time>
}
