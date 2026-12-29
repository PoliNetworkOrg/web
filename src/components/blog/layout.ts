import { CONTAINER, CONTENT_MAIN, PAGE_HERO_TOP } from "@/components/layout/page"

/** The single column of an article: about 75 characters a line, the whole width on phones */
export const ARTICLE_COLUMN = "mx-auto flex w-full max-w-170 flex-col"
export const ARTICLE_MAIN = `${CONTENT_MAIN} ${CONTAINER} ${PAGE_HERO_TOP}`

/** How wide an image as wide as the column is, for `Image` to choose a copy */
export const ARTICLE_IMAGE_SIZES = "(min-width: 48rem) 42.5rem, calc(100vw - 3rem)"

export const ARTICLE_LINK =
  "rounded-sm text-blue-secondary underline decoration-1 underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-2 focus-visible:ring-blue-secondary dark:text-sky-300"
