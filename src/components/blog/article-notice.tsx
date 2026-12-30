import type { ReactNode } from "react"
import { Glass } from "@/components/glass"
import { CONTAINER } from "@/components/layout/page"

/** In place of an article that can't be shown, for a reason other than its address being wrong */
export function ArticleNotice({ title, description, action }: Record<"title" | "description" | "action", ReactNode>) {
  return (
    <main className={`${CONTAINER} pt-40 pb-6 sm:pb-10`}>
      <Glass className="flex flex-col items-start gap-6 rounded-rectangles border-white/50 bg-background-blur p-6 sm:p-10">
        <h1 className="typo-headline-small sm:typo-headline-medium wrap-break-word hyphens-auto text-text-primary">
          {title}
        </h1>
        <p className="typo-body-large text-slate-600 dark:text-slate-300">{description}</p>
        {action}
      </Glass>
    </main>
  )
}
