import { useState } from "react"
import { FiSearch } from "react-icons/fi"
import { useTranslations } from "use-intl"
import AccordionList from "@/components/accordion-list"
import { EMPTY_STATE } from "@/components/layout/page"
import TabsNavigation from "@/components/tabs"
import { Tabs } from "@/components/tabs/tabs"
import { TabsContent } from "@/components/tabs/tabs-content"
import { useEasedHeight } from "@/components/tabs/use-eased-height"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { type Council, councils, SCHOOLS } from "./constants"
import { EmailLink, Marker, PeopleList } from "./people"
import { filterCouncils, nameMatches, searchWords } from "./search"

/** A council's row while closed: the course, and how many represent it */
function CouncilTrigger({ council, course }: { council: Council; course: string }) {
  const t = useTranslations("rappresentanti.councils")
  return (
    <span className="flex min-w-0 flex-col gap-1">
      <span className="text-balance">{course}</span>
      <span className="typo-label-medium text-text-secondary uppercase">
        {t("count", { count: council.people.length })}
      </span>
    </span>
  )
}

/**
 * A council once opened, from what one does most to least: the mailbox that reaches all its representatives, where the
 * School gives one, then its people, PoliNetwork's admins first and marked by its logo, each with their own email
 * under the name where it is published, then the professor who chairs it. The names a search found stand out.
 */
function CouncilDetails({ council, course, words }: { council: Council; course: string; words: string[] }) {
  const t = useTranslations("rappresentanti.councils")
  const { coordinator } = council
  return (
    // The row above keeps only pb-1 while open (see `triggerClassName`): the mailbox sits right under its count, and
    // without one the names take back the row's usual space. A link can't go inside the row's button itself.
    <div className={cn("flex flex-col gap-6", !council.email && "pt-3 sm:pt-4")}>
      {/* The mailbox that reaches them all */}
      {council.email && <EmailLink label={t("emailLabel", { course, email: council.email })} email={council.email} />}
      <PeopleList
        people={council.people}
        // The marker centred on the name; the email under the name, past the marker (4) and the gap (2.5)
        item={(person) => (
          <>
            <span className="flex items-center gap-2.5">
              <Marker name={person.name} />
              <span
                className={cn(
                  // The same size as the names of the university bodies above
                  "typo-title-medium text-pretty text-text-primary",
                  nameMatches(person.name, words) && "font-semibold text-blue-secondary"
                )}
              >
                {person.name}
              </span>
            </span>
            {person.email && <EmailLink name={person.name} email={person.email} className="mt-0.5 pl-6.5" />}
          </>
        )}
      />
      {/* Three lines: what it is, who, and their email */}
      <div className="flex flex-col">
        <p className="typo-label-medium text-text-secondary uppercase">{t("coordinator")}</p>
        <p className="typo-title-medium mt-1 text-text-primary">{coordinator.name}</p>
        {coordinator.email && <EmailLink name={coordinator.name} email={coordinator.email} className="mt-0.5" />}
      </div>
    </div>
  )
}

/**
 * The councils by School, one tab each, in alphabetical order, with a search above them as on /faq: by course or by
 * name, across every School, the tabs left being those with something found. A council is a closed row, as the long
 * lists of /storia are, and opens on its names: a School of twenty courses stays a short page on phones. A search
 * opens its first council, and the panels' box eases to each School's height.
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
    <div className="mx-auto flex w-full max-w-225 flex-col gap-9">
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
                <TabsContent key={entry.school} value={entry.school} className="focus-visible:ring-inset">
                  {/* TabsContent wraps its children in the box that rises in: the gap goes on a box of their own */}
                  <div className="flex flex-col gap-6">
                    <h3 className="typo-headline-extrasmall text-balance text-text-primary max-lg:text-center">
                      {t(`schools.${entry.school}`)}
                    </h3>
                    <AccordionList
                      // A new search opens its first council afresh
                      key={words.join(" ")}
                      defaultValue={words.length > 0 ? entry.councils[0]?.key : undefined}
                      // Twenty rows for a School: closer together than the site's other lists
                      className="gap-3"
                      triggerClassName="py-4 data-[state=open]:pb-1 sm:py-5 sm:data-[state=open]:pb-1"
                      contentClassName="max-w-none"
                      items={entry.councils.map((council) => ({
                        value: council.key,
                        trigger: <CouncilTrigger council={council} course={course(council)} />,
                        content: <CouncilDetails council={council} course={course(council)} words={words} />,
                      }))}
                    />
                  </div>
                </TabsContent>
              ))
            )}
          </div>
        </div>
      </Tabs>
    </div>
  )
}
