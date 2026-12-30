import { FiEyeOff } from "react-icons/fi"
import { useTranslations } from "use-intl"
import type { PostPreview } from "@/lib/articles"

/** Says that the page is a draft, and what it still lacks, in both languages, to be published. */
export function PreviewBanner({ missing, missingAlts }: Pick<PostPreview, "missing" | "missingAlts">) {
  const t = useTranslations("blog.preview")
  const complete = missing.length === 0 && missingAlts.length === 0
  return (
    <aside
      aria-labelledby="draft:title"
      className="flex flex-col gap-3 rounded-rectangles border border-amber-500/50 bg-amber-100/80 p-5 text-amber-950 sm:p-6 dark:bg-amber-950/70 dark:text-amber-50"
    >
      <p id="draft:title" className="typo-title-large flex items-center gap-3">
        <FiEyeOff aria-hidden className="size-5 shrink-0" /> {t("title")}
      </p>
      <p className="typo-body-medium">{complete ? t("complete") : t("incomplete")}</p>
      {!complete && (
        <ul className="typo-body-medium list-disc pl-6">
          {missing.map((field) => (
            <li key={field}>{t(`fields.${field}`)}</li>
          ))}
          {missingAlts.map(({ field, line }, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: two images can be on the same line, and the list is static
            <li key={index}>{t(`imageAlt.${field}`, { line })}</li>
          ))}
        </ul>
      )}
    </aside>
  )
}
