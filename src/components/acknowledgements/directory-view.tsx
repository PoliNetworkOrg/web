import * as Tabs from "@radix-ui/react-tabs"
import { useState } from "react"
import { BiCodeAlt, BiPalette } from "react-icons/bi"
import { FiLayers, FiSearch, FiSettings, FiSmile, FiUser, FiUsers } from "react-icons/fi"
import { GoLaw } from "react-icons/go"
import { LuMegaphone } from "react-icons/lu"
import { useLocale, useTranslations } from "use-intl"
import { Glass } from "@/components/glass"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { CONSULTING_URL } from "./constants"
import { type CreditProject, createDirectory, filterDirectory, groupByPerson } from "./directory"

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

function CreditChips({ entries }: { entries: Iterable<CreditProject["groups"][number]["entries"][number]> }) {
  return (
    <ul className="flex flex-wrap items-start gap-2.5 lg:gap-4">
      {Array.from(entries, ({ id, name, detail }) => (
        <li key={id} className={cn("max-w-full", chip)}>
          {name}
          {detail && <span className={cn("typo-label-small block uppercase", accent)}>{detail}</span>}
        </li>
      ))}
    </ul>
  )
}

function ProjectCard({ project }: { project: CreditProject }) {
  const featured = project.id === "website"
  return (
    <Glass className={cn(panel, "flex min-w-0 flex-col gap-5 p-4 lg:p-6", featured && "md:col-span-full")}>
      <h3 className={cn("typo-title-large wrap-anywhere lg:typo-headline-medium", accent)}>{project.title}</h3>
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
              <CreditChips entries={entries} />
            </div>
          )
        })}
      </div>
    </Glass>
  )
}

export function AcknowledgementsDirectory({ data }: { data: Parameters<typeof createDirectory>[0] }) {
  const t = useTranslations("ringraziamenti")
  const locale = useLocale()
  const [query, setQuery] = useState("")
  const projects = filterDirectory(
    createDirectory(data, locale, (key) => t(`directory.${key}`)),
    query
  )
  const people = groupByPerson(projects)
  const empty = (
    <output className="typo-body-large block px-3 py-8 text-center text-text-secondary">{t("directory.empty")}</output>
  )

  return (
    <Glass className={cn(panel, "p-3 sm:p-5 lg:p-6")}>
      <Tabs.Root defaultValue="project" className="flex flex-col gap-5 lg:gap-8">
        <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
          <Input
            type="search"
            aria-label={t("directory.search")}
            placeholder={t("directory.search")}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            icon={<FiSearch className="size-5" />}
            className="typo-body-large py-3.5 sm:py-4"
            containerClassName="px-4 focus-within:ring-2 focus-within:ring-sky-600 sm:max-w-103 dark:border-white/15 dark:focus-within:bg-background-blur"
          />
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
            <div className="grid items-start gap-3 md:grid-cols-2 lg:gap-6 xl:grid-cols-3">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}

          {!query.trim() && (
            <Glass className={cn(panel, "flex flex-wrap items-center justify-center gap-x-8 gap-y-3 px-4 py-4")}>
              <h3 className={cn("typo-title-large lg:typo-headline-medium text-center", accent)}>
                {t("consulting.title")}
              </h3>
              <a href={CONSULTING_URL} className={cn(chip, "inline-flex items-center gap-2 hover:underline")}>
                <GoLaw aria-hidden className="size-5 shrink-0" />
                {t("consulting.studio")}
              </a>
            </Glass>
          )}
        </Tabs.Content>

        <Tabs.Content value="person" className="data-[state=inactive]:hidden">
          {people.length === 0 ? (
            empty
          ) : (
            <div className="grid items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-6 lg:gap-6">
              {people.map(({ id, name, contributions }, index) => (
                <Glass
                  key={id}
                  className={cn(
                    panel,
                    "flex min-w-0 flex-col gap-4 p-4 lg:p-6",
                    people.length < 3 || (people.length >= 5 && index < 2) ? "lg:col-span-3" : "lg:col-span-2"
                  )}
                >
                  <h3 className={cn("typo-title-large wrap-anywhere lg:typo-headline-medium", accent)}>{name}</h3>
                  <CreditChips entries={contributions.values()} />
                </Glass>
              ))}
            </div>
          )}
        </Tabs.Content>
      </Tabs.Root>
    </Glass>
  )
}
