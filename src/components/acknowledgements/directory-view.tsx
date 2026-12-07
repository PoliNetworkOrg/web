import * as Tabs from "@radix-ui/react-tabs"
import { useRef, useState } from "react"
import { BiCodeAlt, BiPalette } from "react-icons/bi"
import { FiArrowUpRight, FiLayers, FiSearch, FiSettings, FiSmile, FiUser, FiUsers, FiX } from "react-icons/fi"
import { GoLaw } from "react-icons/go"
import { LuMegaphone } from "react-icons/lu"
import { useLocale, useTranslations } from "use-intl"
import { Glass } from "@/components/glass"
import { Link } from "@/components/link"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { CONSULTING_URL } from "./constants"
import {
  type CreditProject,
  createDirectory,
  filterDirectory,
  groupByPerson,
  type ProjectCatalog,
  personKey,
} from "./directory"

const accent = "text-blue-secondary dark:text-sky-300"
const panel = "rounded-rectangles border-white/40 bg-background-blur dark:border-white/15"
const chip =
  "typo-title-medium wrap-anywhere rounded-rectangles border border-white/40 bg-background-blur px-3.5 py-1.5 dark:border-white/15"
const tab =
  "typo-title-medium flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full px-3 text-text-secondary focus-visible:outline-2 focus-visible:outline-sky-600 data-[state=active]:bg-background-blur data-[state=active]:text-text-primary sm:gap-3.5"

const groupIcons = {
  settings: FiSettings,
  palette: BiPalette,
  code: BiCodeAlt,
  smile: FiSmile,
  users: FiUsers,
  megaphone: LuMegaphone,
}

type Credit = CreditProject["groups"][number]["entries"][number]
const grid = "flex flex-wrap items-stretch gap-3 lg:gap-6"
const interaction =
  "cursor-pointer rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-sky-600"

function cardWidth(entries: Credit[]) {
  const wide = entries.length > 6 || (entries.length >= 4 && entries.some(({ name }) => name.length > 24))
  return cn("grow basis-full sm:basis-[45%]", !wide && "xl:basis-[30%]")
}

function CreditChips({ entries, onPerson }: { entries: Credit[]; onPerson?: (person: string) => void }) {
  return (
    <ul className="flex flex-wrap items-start gap-2.5 lg:gap-4">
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
    <Glass className={cn(panel, "flex min-w-0 flex-col gap-5 p-4 lg:p-6", width)}>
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
      <div className={cn("grid gap-x-6 gap-y-5", featured && "md:grid-cols-2")}>
        {project.groups.map(({ id, title, icon, entries }) => {
          if (!entries.length) return null
          const Icon = icon && groupIcons[icon]
          return (
            <div key={id} className="flex min-w-0 flex-col gap-3">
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
    </Glass>
  )
}

export function AcknowledgementsDirectory({
  data,
  projectCatalog,
}: {
  data: Parameters<typeof createDirectory>[0]
  projectCatalog: ProjectCatalog
}) {
  const t = useTranslations("ringraziamenti")
  const locale = useLocale()
  const inputRef = useRef<HTMLInputElement>(null)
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
    inputRef.current?.focus()
  }

  function changeQuery(value: string) {
    setSelectedPerson(undefined)
    setQuery(value)
  }

  const empty = (
    <output className="typo-body-large block px-3 py-8 text-center text-text-secondary">{t("directory.empty")}</output>
  )

  return (
    <Glass className={cn(panel, "p-3 sm:p-5 lg:p-6")}>
      <Tabs.Root defaultValue="project" className="flex flex-col gap-5 lg:gap-8">
        <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:max-w-103">
            <Input
              ref={inputRef}
              type="search"
              aria-label={t("directory.search")}
              placeholder={t("directory.search")}
              value={query}
              onChange={(event) => changeQuery(event.target.value)}
              icon={<FiSearch className="size-5" />}
              className="typo-body-large min-w-0 py-3.5 sm:py-4 [&::-webkit-search-cancel-button]:hidden"
              containerClassName="min-w-0 px-4 focus-within:ring-2 focus-within:ring-sky-600 dark:border-white/15 dark:focus-within:bg-background-blur"
            />
            {query && (
              <button
                type="button"
                aria-label={t("directory.clear")}
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-full bg-background-blur",
                  interaction
                )}
                onClick={() => {
                  changeQuery("")
                  inputRef.current?.focus()
                }}
              >
                <FiX aria-hidden className="size-5" />
              </button>
            )}
          </div>
          <Tabs.List
            aria-label={t("directory.groupBy")}
            className="flex shrink-0 gap-1 rounded-full border border-white/40 bg-background-blur p-1.5 sm:gap-2 dark:border-white/15"
          >
            <Tabs.Trigger value="project" className={tab}>
              <FiLayers aria-hidden className="size-5 shrink-0" />
              {t("directory.project")}
            </Tabs.Trigger>
            <Tabs.Trigger value="person" className={tab}>
              <FiUser aria-hidden className="size-5 shrink-0" />
              {t("directory.person")}
            </Tabs.Trigger>
          </Tabs.List>
        </div>

        <Tabs.Content value="project" className="flex flex-col gap-5 data-[state=inactive]:hidden lg:gap-8">
          {projects.length === 0 ? (
            empty
          ) : (
            <div className={grid}>
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} onPerson={setPerson} />
              ))}
            </div>
          )}
        </Tabs.Content>

        <Tabs.Content value="person" className="data-[state=inactive]:hidden">
          {people.length === 0 ? (
            empty
          ) : (
            <div className={grid}>
              {people.map(({ id, name, contributions }) => {
                const entries = [...contributions.values()]
                return (
                  <Glass key={id} className={cn(panel, "flex min-w-0 flex-col gap-4 p-4 lg:p-6", cardWidth(entries))}>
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
                  </Glass>
                )
              })}
            </div>
          )}
        </Tabs.Content>
        {!query.trim() && (
          <Glass className={cn(panel, "flex flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6")}>
            <div className="flex min-w-0 items-start gap-3">
              <GoLaw aria-hidden className={cn("mt-0.5 size-6 shrink-0", accent)} />
              <div>
                <h3 className="typo-title-large">{t("consulting.title")}</h3>
                <p className="typo-body-medium mt-1 max-w-140 text-text-secondary">{t("consulting.lead")}</p>
              </div>
            </div>
            <a href={CONSULTING_URL} className={cn(chip, "inline-flex items-center gap-2", interaction)}>
              {t("consulting.studio")}
              <FiArrowUpRight aria-hidden className="size-4 shrink-0" />
            </a>
          </Glass>
        )}
      </Tabs.Root>
    </Glass>
  )
}
