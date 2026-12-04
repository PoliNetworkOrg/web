import { useState } from "react"
import { FiExternalLink, FiMail, FiSearch } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { EMPTY_STATE } from "@/components/layout/page"
import TabsNavigation from "@/components/tabs"
import { Tabs } from "@/components/tabs/tabs"
import { TabsContent } from "@/components/tabs/tabs-content"
import { useEasedHeight } from "@/components/tabs/use-eased-height"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { type Council, councils, SCHOOL_PAGES, SCHOOLS } from "./constants"
import { filterCouncils, nameMatches, searchWords } from "./search"

const CONTACT =
  "typo-label-large flex min-w-0 items-center gap-2 rounded-sm text-blue-secondary decoration-1 underline-offset-4 outline-none transition-colors duration-200 hover:text-blue-primary hover:underline focus-visible:underline focus-visible:ring-2 focus-visible:ring-blue-secondary"

/**
 * One card per council, like the course cards of /storia: the course, how many represent it, their names on the same
 * dots, and at the bottom the mailbox that reaches all of them (or the School's page, where the School gives none).
 * The names a search found stand out.
 */
function CouncilCard({ council, words }: { council: Council; words: string[] }) {
  const t = useTranslations("rappresentanti.councils")
  const course = t(`names.${council.key}`)
  return (
    <li className="mb-3 flex break-inside-avoid flex-col gap-4 rounded-2xl border border-white/70 bg-white/45 p-4 sm:mb-4 sm:p-5">
      <div className="flex flex-col gap-1">
        <h4 className="typo-title-medium text-balance text-text-primary">{course}</h4>
        <p className="typo-label-medium text-text-secondary uppercase">
          {t("count", { count: council.people.length })}
        </p>
      </div>
      <ul className="flex flex-col gap-2">
        {council.people.map((name) => {
          const found = nameMatches(name, words)
          return (
            <li key={name} className="grid grid-cols-[0.75rem_minmax(0,1fr)] items-start gap-x-3">
              <span
                aria-hidden
                className={cn(
                  "mt-1.5 size-3 rounded-full border-[3px] border-blue-primary/35 bg-white",
                  found && "border-blue-secondary"
                )}
              />
              <span
                className={cn(
                  "typo-body-medium text-pretty text-text-primary",
                  found && "font-semibold text-blue-secondary"
                )}
              >
                {name}
              </span>
            </li>
          )
        })}
      </ul>
      {council.email ? (
        <a
          href={`mailto:${council.email}`}
          aria-label={t("emailLabel", { course, email: council.email })}
          className={CONTACT}
        >
          <FiMail aria-hidden className="size-4 shrink-0" />
          <span className="truncate">{council.email}</span>
        </a>
      ) : (
        <a
          href={SCHOOL_PAGES[council.school]}
          aria-label={t("noEmailLabel", { course })}
          target="_blank"
          rel="noreferrer"
          className={CONTACT}
        >
          <FiExternalLink aria-hidden className="size-4 shrink-0" />
          <span className="truncate">{t("noEmail")}</span>
        </a>
      )}
    </li>
  )
}

/**
 * The councils by School, one tab each, in alphabetical order, with a search above them as on /faq: by course or by
 * name, across every School, the tabs left being those with something found. The councils go from one name to almost
 * forty, so the cards flow in columns rather than rows, and the panels' box eases to each School's height.
 */
export function Councils() {
  const t = useTranslations("rappresentanti")
  const { box, content, onValueChange } = useEasedHeight()
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<string>(SCHOOLS[0])
  const words = searchWords(query)
  const course = (council: Council) => t(`councils.names.${council.key}`)
  const found = filterCouncils(councils, words, course)
  const schools = SCHOOLS.map((school) => ({
    school,
    councils: found.filter((council) => council.school === school).sort((a, b) => course(a).localeCompare(course(b))),
  })).filter((entry) => entry.councils.length > 0)
  const active = schools.some((entry) => entry.school === selected) ? selected : schools[0]?.school

  return (
    <div className="flex flex-col gap-9">
      <div className="relative mx-auto w-full max-w-lg">
        <Input
          type="search"
          icon={<FiSearch className="size-5" />}
          aria-label={t("councils.search.label")}
          placeholder={t("councils.search.placeholder")}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {/* In the gap under the field, so the tabs stay right below the search */}
        <output className="typo-body-medium absolute inset-x-0 top-full mt-1.5 text-center text-text-secondary">
          {words.length > 0 && t("councils.search.results", { count: found.length })}
        </output>
      </div>

      {/* The eased box stays mounted while a search empties it, so it keeps following the panels' height */}
      <Tabs
        value={active}
        onValueChange={(value) => {
          onValueChange()
          setSelected(value)
        }}
        className="gap-6"
      >
        {schools.length > 0 && (
          <TabsNavigation
            items={schools.map(({ school }) => ({ value: school, label: t(`schoolsShort.${school}`) }))}
          />
        )}
        <div ref={box}>
          <div ref={content}>
            {schools.length === 0 ? (
              <div className={EMPTY_STATE}>
                <p>{t("councils.search.none")}</p>
                <Button variant="glass" className="mt-4" onClick={() => setQuery("")}>
                  {t("councils.search.clear")}
                </Button>
              </div>
            ) : (
              schools.map((entry) => (
                <TabsContent
                  key={entry.school}
                  value={entry.school}
                  className="flex flex-col gap-6 focus-visible:ring-inset"
                >
                  <h3 className="typo-headline-extrasmall text-balance text-text-primary">
                    {t(`schools.${entry.school}`)}
                  </h3>
                  <ul className="columns-1 gap-3 sm:columns-2 sm:gap-4 xl:columns-3">
                    {entry.councils.map((council) => (
                      <CouncilCard key={council.key} council={council} words={words} />
                    ))}
                  </ul>
                </TabsContent>
              ))
            )}
          </div>
        </div>
      </Tabs>
    </div>
  )
}
