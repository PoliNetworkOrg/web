import { useState } from "react"
import { BiCodeAlt, BiPalette } from "react-icons/bi"
import { FiArrowUpRight, FiSearch, FiSettings, FiSmile, FiUsers } from "react-icons/fi"
import { LuMegaphone } from "react-icons/lu"
import { useLocale, useTranslations } from "use-intl"
import { Glass } from "@/components/glass"
import { EMPTY_STATE } from "@/components/layout/page"
import { Link } from "@/components/link"
import TabsNavigation from "@/components/tabs"
import { Tabs } from "@/components/tabs/tabs"
import { TabsContent } from "@/components/tabs/tabs-content"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import {
  type Acknowledgements,
  type CreditProject,
  createDirectory,
  filterDirectory,
  groupByPerson,
  type ProjectCatalog,
  personKey,
} from "./directory"

const accent = "text-blue-secondary dark:text-sky-300"
const panel = "rounded-rectangles border-white/40 bg-background-blur dark:border-white/15"
/**
 * A card inside the directory's glass panel: the same surface without a blur of its own, since a backdrop blur
 * nested in another one costs a layer per card on phones and adds nothing over the panel's
 */
const card = cn("flex min-w-0 flex-col gap-5 border p-4 lg:gap-6 lg:p-6", panel)
const chip =
  "typo-title-medium wrap-anywhere rounded-rectangles border border-white/40 bg-background-blur px-3.5 py-1.5 dark:border-white/15"

const groupIcons = {
  settings: FiSettings,
  palette: BiPalette,
  code: BiCodeAlt,
  smile: FiSmile,
  users: FiUsers,
  megaphone: LuMegaphone,
}

type Credit = CreditProject["groups"][number]["entries"][number]
const grid = "flex flex-wrap items-stretch gap-3 lg:gap-8"
const interaction =
  "cursor-pointer rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-blue-secondary"

function cardWidth(entries: Credit[]) {
  const wide = entries.length > 6 || (entries.length >= 4 && entries.some(({ name }) => name.length > 24))
  return cn("grow basis-full sm:basis-[45%]", !wide && "xl:basis-[30%]")
}

function CreditChips({ entries, onPerson }: { entries: Credit[]; onPerson?: (person: string) => void }) {
  return (
    <ul className="flex flex-wrap items-start gap-2.5 lg:gap-5">
      {entries.map(({ id, name, detail, href }) => {
        const label = (
          <>
            {name}
            {detail && <span className={cn("typo-label-small block uppercase", accent)}>{detail}</span>}
          </>
        )
        return (
          <li key={id} className="max-w-full">
            {onPerson ? (
              <button
                type="button"
                onClick={() => onPerson(name)}
                className={cn("block text-start", interaction, chip)}
              >
                {label}
              </button>
            ) : href ? (
              <Link href={href} className={cn("block", interaction, chip)}>
                {label}
              </Link>
            ) : (
              <span className={cn("block", chip)}>{label}</span>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function ProjectCard({ project, onPerson }: { project: CreditProject; onPerson: (person: string) => void }) {
  const featured = project.id === "website"
  const width = featured ? "basis-full" : cardWidth(project.groups.flatMap(({ entries }) => entries))
  return (
    <div className={cn(card, width)}>
      <h3 className={cn("typo-title-large wrap-anywhere lg:typo-headline-medium", accent)}>
        {project.href ? (
          <Link href={project.href} className={cn("inline-flex items-baseline gap-1", interaction)}>
            {project.title}
            <FiArrowUpRight aria-hidden className="size-4 shrink-0 self-center" />
          </Link>
        ) : (
          project.title
        )}
      </h3>
      <div className={cn("grid gap-x-6 gap-y-5 lg:gap-y-6", featured && "md:grid-cols-2")}>
        {project.groups.map(({ id, title, icon, entries }) => {
          if (!entries.length) return null
          const Icon = icon && groupIcons[icon]
          return (
            <div key={id} className="flex min-w-0 flex-col gap-3 lg:gap-4">
              {title && (
                <h4 className="typo-title-large flex items-center gap-2">
                  {Icon && <Icon aria-hidden className="size-5 shrink-0" />}
                  {title}
                </h4>
              )}
              <CreditChips entries={entries} onPerson={onPerson} />
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function AcknowledgementsDirectory({
  data,
  projectCatalog,
}: {
  data: Acknowledgements
  projectCatalog: ProjectCatalog
}) {
  const t = useTranslations("ringraziamenti")
  const locale = useLocale()
  const [query, setQuery] = useState("")
  const [selectedPerson, setSelectedPerson] = useState<string>()
  const projects = filterDirectory(
    createDirectory(data, locale, (key) => t(`directory.${key}`), projectCatalog),
    query,
    selectedPerson
  )
  const people = groupByPerson(projects)

  function setPerson(name: string) {
    const id = personKey(name)
    setSelectedPerson(id === selectedPerson ? undefined : id)
    setQuery(id === selectedPerson ? "" : name)
  }

  function changeQuery(value: string) {
    setSelectedPerson(undefined)
    setQuery(value)
  }

  const empty = (
    <div className={EMPTY_STATE}>
      <p>{t("directory.empty")}</p>
      <Button variant="glass" className="mt-4" onClick={() => changeQuery("")}>
        {t("directory.clear")}
      </Button>
    </div>
  )

  return (
    <Glass className={cn(panel, "p-3 sm:p-5 lg:p-6")}>
      <Tabs defaultValue="project" className="gap-5 lg:gap-9">
        <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
          <div className="min-w-0 flex-1 sm:max-w-103">
            <Input
              type="search"
              icon={<FiSearch className="size-5" />}
              aria-label={t("directory.search")}
              placeholder={t("directory.search")}
              value={query}
              onChange={(event) => changeQuery(event.target.value)}
            />
          </div>
          <div className="shrink-0">
            <TabsNavigation
              aria-label={t("directory.groupBy")}
              items={[
                { value: "project", label: t("directory.project") },
                { value: "person", label: t("directory.person") },
              ]}
            />
          </div>
        </div>

        <TabsContent value="project" className="focus-visible:ring-inset">
          {projects.length === 0 ? (
            empty
          ) : (
            <div className={grid}>
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} onPerson={setPerson} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="person" className="focus-visible:ring-inset">
          {people.length === 0 ? (
            empty
          ) : (
            <div className={grid}>
              {people.map(({ id, name, contributions }) => {
                const entries = [...contributions.values()]
                return (
                  <div key={id} className={cn(card, cardWidth(entries))}>
                    <h3 className={cn("typo-title-large wrap-anywhere lg:typo-headline-medium", accent)}>
                      <button
                        type="button"
                        aria-pressed={selectedPerson === id}
                        className={cn("text-start", interaction)}
                        onClick={() => setPerson(name)}
                      >
                        {name}
                      </button>
                    </h3>
                    <CreditChips entries={entries} />
                  </div>
                )
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </Glass>
  )
}
