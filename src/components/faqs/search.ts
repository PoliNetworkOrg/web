import type { Locale } from "@/i18n/config"
import type { ApiOutput } from "@/types"

type FaqCategory = ApiOutput["web"]["faqs"]["getAllFaqs"][number]

const normalize = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("it")

/**
 * Search all questions, answers and category names, preserving the order chosen in the dashboard. It searches the text
 * the page shows: in English, the English one where the dashboard has it (as `localized` does)
 */
export function filterFaqCategories(categories: FaqCategory[], query: string, locale: Locale = "it"): FaqCategory[] {
  const words = normalize(query).trim().split(/\s+/).filter(Boolean)
  if (!words.length) return categories
  const shown = (italian: string | null, english?: string | null) => (locale === "en" && english) || italian || ""
  return categories
    .map((category) => ({
      ...category,
      faqs: category.faqs.filter((faq) => {
        const text = normalize(
          [
            shown(category.titleIt, category.titleEn),
            shown(faq.titleIt, faq.titleEn),
            shown(faq.descriptionIt, faq.descriptionEn),
          ].join(" ")
        )
        return words.every((word) => text.includes(word))
      }),
    }))
    .filter((category) => category.faqs.length > 0)
}
