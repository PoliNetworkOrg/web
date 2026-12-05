import { useLocale, useTranslations } from "use-intl"
import AccordionList from "@/components/accordion-list"
import { FaqAnswer } from "@/components/faqs/faq-answer"
import { CONTAINER, SECTION_TITLE } from "@/components/layout/page"
import { RevealGroup } from "@/components/reveal"
import { localized } from "@/i18n/localized"
import { cn } from "@/lib/utils"
import type { FreshmanContent } from "@/queries/types"

export function FAQsPage({ faqs }: { faqs: FreshmanContent["faqs"] }) {
  const t = useTranslations("matricole.faqs")
  const locale = useLocale()
  const accordionItems = faqs.map((faq) => ({
    value: String(faq.faqId),
    trigger: localized(faq, "title", locale),
    content: <FaqAnswer text={localized(faq, "description", locale)} />,
  }))
  return (
    <RevealGroup as="section" className={cn(CONTAINER, "flex flex-col items-center gap-10 sm:gap-14")}>
      <h2 className={cn(SECTION_TITLE, "text-center")}>{t("title")}</h2>

      <div className="flex w-full max-w-255 flex-col">
        <AccordionList items={accordionItems} />
      </div>
    </RevealGroup>
  )
}
