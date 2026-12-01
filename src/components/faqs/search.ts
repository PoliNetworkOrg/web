import type { ApiOutput } from "@/types"

type FaqCategory = ApiOutput["web"]["faqs"]["getAllFaqs"][number]

const normalize = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("it")

/** Search all questions, answers and category names, preserving the order chosen in the dashboard. */
export function filterFaqCategories(categories: FaqCategory[], query: string): FaqCategory[] {
  const words = normalize(query).trim().split(/\s+/).filter(Boolean)
  if (!words.length) return categories
  return categories
    .map((category) => ({
      ...category,
      faqs: category.faqs.filter((faq) => {
        const text = normalize(`${category.titleIt} ${faq.titleIt} ${faq.descriptionIt}`)
        return words.every((word) => text.includes(word))
      }),
    }))
    .filter((category) => category.faqs.length > 0)
}
