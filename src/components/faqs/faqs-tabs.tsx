import { useState } from "react"
import type { IconType } from "react-icons"
import { FiBookOpen, FiDollarSign, FiEdit, FiFileText, FiHelpCircle, FiSearch, FiSend } from "react-icons/fi"
import { useLocale, useTranslations } from "use-intl"
import AccordionList from "@/components/accordion-list"
import CalloutItem from "@/components/callout-item"
import { FaqAnswer } from "@/components/faqs/faq-answer"
import TabsNavigation from "@/components/tabs"
import { Tabs } from "@/components/tabs/tabs"
import { TabsContent } from "@/components/tabs/tabs-content"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"
import { Input } from "@/components/ui/input"
import { localized } from "@/i18n/localized"
import type { ApiOutput } from "@/types"
import { filterFaqCategories } from "./search"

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
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<string | undefined>(undefined)
  const searching = query.trim().length > 0
  // A category without answers would only open on an empty panel
  const tabs = filterFaqCategories(categories, query, locale)
    .filter((category) => category.faqs.length > 0)
    .map((category) => ({
      value: String(category.categoryId),
      label: localized(category, "title", locale),
      icon: (category.icon && ICONS[category.icon]) || FiHelpCircle,
      accordionItems: category.faqs.map((faq) => ({
        value: String(faq.faqId),
        trigger: localized(faq, "title", locale),
        content: <FaqAnswer text={localized(faq, "description", locale)} />,
      })),
    }))
  const activeTab = tabs.some((tab) => tab.value === selected) ? selected : tabs[0]?.value
  const resultCount = tabs.reduce((count, tab) => count + tab.accordionItems.length, 0)

  return (
    <div className="mx-auto flex w-full max-w-225 flex-col gap-16 md:gap-24">
      {/* Search, categories and answers read as one block right under the hero, as the group search on the home */}
      <div className="flex w-full flex-col items-center gap-9">
        <div className="relative mx-auto w-full max-w-lg">
          <Input
            type="search"
            icon={<FiSearch className="size-5" />}
            aria-label={t("search.label")}
            placeholder={t("search.placeholder")}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {/* In the gap under the field, so the categories stay right below the search */}
          <output className="typo-body-medium absolute inset-x-0 top-full mt-1.5 text-center text-text-secondary">
            {searching && t("search.results", { count: resultCount })}
          </output>
        </div>
        {tabs.length === 0 ? (
          <EmptyState
            icon={searching ? FiSearch : FiHelpCircle}
            action={
              searching && (
                <Button variant="secondary" onClick={() => setQuery("")}>
                  {t("search.clear")}
                </Button>
              )
            }
          >
            {searching ? t("search.none") : t("empty")}
          </EmptyState>
        ) : (
          <Tabs
            value={activeTab}
            onValueChange={setSelected}
            className="flex w-full flex-col items-center gap-10 sm:gap-14"
          >
            {/* With several categories the strip scrolls: on phones it runs to the screen edges */}
            {tabs.length > 1 && (
              <TabsNavigation
                items={tabs}
                className="max-sm:-mx-6 max-sm:w-[calc(100%+3rem)] max-sm:max-w-none max-sm:rounded-none max-sm:border-x-0"
              />
            )}
            {tabs.map((tab) => (
              <TabsContent value={tab.value} key={tab.value} className="w-full min-w-0">
                {tab.accordionItems.length > 0 ? (
                  <AccordionList
                    key={query.trim()}
                    items={tab.accordionItems}
                    defaultValue={tab.accordionItems[0]?.value}
                  />
                ) : (
                  <EmptyState icon={FiHelpCircle}>{t("emptyCategory")}</EmptyState>
                )}
              </TabsContent>
            ))}
          </Tabs>
        )}
      </div>

      <CalloutItem
        title={t("callout.title")}
        // The guides are switched off for now (see routes/guide/route.tsx): an unanswered question goes to us
        href="/contatti"
        buttonText={t("callout.button")}
        className="w-full"
      />
    </div>
  )
}
