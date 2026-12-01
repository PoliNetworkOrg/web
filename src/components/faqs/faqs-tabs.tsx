import { useState } from "react"
import type { IconType } from "react-icons"
import { FiBookOpen, FiDollarSign, FiEdit, FiFileText, FiHelpCircle, FiSearch, FiSend } from "react-icons/fi"
import AccordionList from "@/components/accordion-list"
import CalloutItem from "@/components/callout-item"
import { FaqAnswer } from "@/components/faqs/faq-answer"
import { EMPTY_STATE } from "@/components/layout/page"
import TabsNavigation from "@/components/tabs"
import { Tabs } from "@/components/tabs/tabs"
import { TabsContent } from "@/components/tabs/tabs-content"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<string | undefined>(undefined)
  const searching = query.trim().length > 0
  // A category without answers would only open on an empty panel
  const tabs = filterFaqCategories(categories, query)
    .filter((category) => category.faqs.length > 0)
    .map((category) => ({
      value: String(category.categoryId),
      label: category.titleIt,
      icon: (category.icon && ICONS[category.icon]) || FiHelpCircle,
      accordionItems: category.faqs.map((faq) => ({
        value: String(faq.faqId),
        trigger: faq.titleIt,
        content: <FaqAnswer text={faq.descriptionIt} />,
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
            aria-label="Cerca nelle domande e nelle risposte"
            placeholder="Cerca nelle FAQ…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {/* In the gap under the field, so the categories stay right below the search */}
          <output className="typo-body-medium absolute inset-x-0 top-full mt-1.5 text-center text-text-secondary">
            {searching && `${resultCount} ${resultCount === 1 ? "risposta trovata" : "risposte trovate"}`}
          </output>
        </div>
        {tabs.length === 0 ? (
          <div className={EMPTY_STATE}>
            <p>
              {searching
                ? "Nessuna FAQ corrisponde alla ricerca. Prova con altre parole."
                : "Nessuna FAQ disponibile al momento."}
            </p>
            {searching && (
              <Button variant="glass" className="mt-4" onClick={() => setQuery("")}>
                Cancella ricerca
              </Button>
            )}
          </div>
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
                className="max-sm:-mx-6 max-sm:w-[calc(100%+3rem)] max-sm:rounded-none max-sm:border-x-0"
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
                  <p className={EMPTY_STATE}>Non ci sono ancora domande in questa categoria.</p>
                )}
              </TabsContent>
            ))}
          </Tabs>
        )}
      </div>

      <CalloutItem
        title="Non trovi ciò che stai cercando?"
        href="/guide"
        buttonText={
          <>
            <span className="sm:hidden">Guide</span>
            <span className="hidden sm:inline">Esplora le Guide</span>
          </>
        }
        className="w-full"
      />
    </div>
  )
}
