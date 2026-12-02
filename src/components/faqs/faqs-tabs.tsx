import type { IconType } from "react-icons"
import { FiBookOpen, FiDollarSign, FiEdit, FiFileText, FiHelpCircle, FiSend } from "react-icons/fi"
import { useLocale, useTranslations } from "use-intl"
import AccordionList from "@/components/accordion-list"
import CalloutItem from "@/components/callout-item"
import { EMPTY_STATE } from "@/components/layout/page"
import TabsNavigation from "@/components/tabs"
import { Tabs } from "@/components/tabs/tabs"
import { TabsContent } from "@/components/tabs/tabs-content"
import { localized } from "@/i18n/localized"
import type { ApiOutput } from "@/types"

type FaqCategory = ApiOutput["web"]["faqs"]["getAllFaqs"][number]

const ICONS: Record<string, IconType> = {
  "book-open": FiBookOpen,
  "dollar-sign": FiDollarSign,
  edit: FiEdit,
  "file-text": FiFileText,
  send: FiSend,
}

export function FaqsTabs({ categories }: { categories: FaqCategory[] }) {
  const t = useTranslations("faq")
  const locale = useLocale()
  // A category without answers would only open on an empty panel
  const tabs = categories
    .filter((category) => category.faqs.length > 0)
    .map((category) => ({
      value: String(category.categoryId),
      label: localized(category, "title", locale),
      icon: (category.icon && ICONS[category.icon]) || FiHelpCircle,
      accordionItems: category.faqs.map((faq) => ({
        value: String(faq.faqId),
        trigger: localized(faq, "title", locale),
        // Answers are plain text: keep the line breaks the editors typed
        content: <p className="whitespace-pre-line">{localized(faq, "description", locale)}</p>,
      })),
    }))
  const defaultTab = tabs[0]

  return (
    <div className="mx-auto flex w-full max-w-225 flex-col gap-16 md:gap-24">
      {tabs.length === 0 ? (
        <p className={EMPTY_STATE}>{t("empty")}</p>
      ) : (
        <Tabs defaultValue={defaultTab?.value} className="flex w-full flex-col items-center gap-10 sm:gap-14">
          {/* With several categories the strip scrolls: on phones it runs to the screen edges */}
          {tabs.length > 1 && (
            <TabsNavigation
              items={tabs}
              className="max-sm:-mx-6 max-sm:w-[calc(100%+3rem)] max-sm:rounded-none max-sm:border-x-0"
            />
          )}
          {tabs.map((tab) => (
            <TabsContent value={tab.value} key={tab.value} className="w-full min-w-0">
              {tab.accordionItems.length > 0 ? (
                <AccordionList items={tab.accordionItems} defaultValue={tab.accordionItems[0]?.value} />
              ) : (
                <p className={EMPTY_STATE}>{t("emptyCategory")}</p>
              )}
            </TabsContent>
          ))}
        </Tabs>
      )}

      <CalloutItem
        title={t("callout.title")}
        href="/guide"
        buttonText={
          <>
            <span className="sm:hidden">{t("callout.buttonShort")}</span>
            <span className="hidden sm:inline">{t("callout.button")}</span>
          </>
        }
        className="w-full"
      />
    </div>
  )
}
