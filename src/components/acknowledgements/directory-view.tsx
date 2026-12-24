import { useRef, useState } from "react"
import { BiCodeAlt, BiPalette } from "react-icons/bi"
import {
  FiArrowUpRight,
  FiBookOpen,
  FiCamera,
  FiHeart,
  FiSearch,
  FiServer,
  FiSettings,
  FiShield,
  FiSmile,
  FiStar,
  FiUsers,
  FiX,
} from "react-icons/fi"
import { LuMegaphone } from "react-icons/lu"
import { useLocale, useTranslations } from "use-intl"
import { Glass } from "@/components/glass"
import { Link } from "@/components/link"
import TabsNavigation from "@/components/tabs"
import { Tabs } from "@/components/tabs/tabs"
import { TabsContent } from "@/components/tabs/tabs-content"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import type { AcknowledgementIcon } from "@/queries/acknowledgements.contract"
import {
  type Acknowledgements,
  type Credit,
  type CreditProject,
  createDirectory,
  filterDirectory,
  groupByPerson,
} from "./directory"

const accent = "text-blue-secondary dark:text-sky-300"
const panel = "rounded-rectangles border-white/40 bg-background-blur dark:border-white/15"
/**
 * A card inside the directory's glass panel: the same surface without a blur of its own, since a backdrop blur
 * nested in another one costs a layer per card on phones and adds nothing over the panel's
 */
const card = cn("flex min-w-0 flex-col gap-5 border p-4 lg:gap-6 lg:p-6", panel)
const chip =
  "typo-title-medium wrap-anywhere rounded-rectangles border border-white/70 bg-white/45 px-3.5 py-1.5 dark:border-white/15 dark:bg-white/10"

const groupIcons = {
  settings: FiSettings,
  palette: BiPalette,
  code: BiCodeAlt,
  smile: FiSmile,
  users: FiUsers,
  megaphone: LuMegaphone,
  server: FiServer,
  shield: FiShield,
  book: FiBookOpen,
  camera: FiCamera,
  heart: FiHeart,
  star: FiStar,
} satisfies Record<AcknowledgementIcon, unknown>

/** Sections with at most this many people take the full width of a wide card */
const SHORT_SECTION = 2

/** Wide cards take a row each; narrower ones share rows, three to a row on large screens */
const stack = "flex flex-col gap-3 lg:gap-8"
const grid = "grid items-start gap-3 sm:grid-cols-2 lg:gap-8 xl:grid-cols-3"
const interaction =
  "cursor-pointer rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-blue-secondary"

/** A clickable chip: only the name is underlined on hover, not the tag under it */
const chipInteraction = "group/chip cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-blue-secondary"

function CreditChips({
  entries,
  onPerson,
  selectedPerson,
  compact = false,
}: {
  entries: (Credit & { person?: string })[]
  onPerson?: (person: string, name: string) => void
  /** The person picked: their chips toggle the pick off */
  selectedPerson?: string
  /** Closer chips, for the narrower cards */
  compact?: boolean
}) {
  return (
    <ul
      className={cn(
        "grid grid-cols-1 items-stretch gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(min(100%,14rem),1fr))]",
        !compact && "lg:gap-5"
      )}
    >
      {entries.map(({ id, name, detail, href, person }) => {
        const label = (
          <>
            <span className="underline-offset-4 group-hover/chip:underline">{name}</span>
            {detail && <span className={cn("typo-label-small block uppercase", accent)}>{detail}</span>}
          </>
        )
        return (
          <li key={id} className="min-w-0">
            {onPerson && person ? (
              <button
                type="button"
                aria-pressed={person === selectedPerson}
                onClick={() => onPerson(person, name)}
                className={cn("block size-full text-start", chipInteraction, chip)}
              >
                {label}
              </button>
            ) : href ? (
              <Link href={href} className={cn("block size-full", chipInteraction, chip)}>
                {label}
              </Link>
            ) : (
              <span className={cn("block size-full", chip)}>{label}</span>
            )}
          </li>
        )
      })}
    </ul>
  )
}

/** Consecutive narrow cards in one grid, each wide card on its own, in the order of the page */
function rows(projects: CreditProject[]) {
  const result: (CreditProject | CreditProject[])[] = []
  for (const project of projects) {
    const last = result.at(-1)
    if (project.wide) result.push(project)
    else if (Array.isArray(last)) last.push(project)
    else result.push([project])
  }
  return result
}

type CreditGroup = CreditProject["groups"][number]

/**
 * The sections in the order they show: in a wide card a full-row section after an unpaired half-row one waits until
 * the next half-row one fills the row, so no row stays half empty. Reordering here, rather than with a dense grid,
 * keeps the order of the page, of the keyboard and of screen readers the same as the one on screen
 */
function readingOrder(groups: CreditGroup[], isFull: (group: CreditGroup) => boolean) {
  const result: CreditGroup[] = []
  let held: CreditGroup[] = []
  // How many half-row sections so far: when odd, the last row has room for one more
  let halves = 0
  for (const group of groups) {
    const open = halves % 2 === 1
    if (isFull(group)) {
      if (open) held.push(group)
      else result.push(group)
      continue
    }
    halves++
    result.push(group)
    if (open) {
      result.push(...held)
      held = []
    }
  }
  return [...result, ...held]
}

function ProjectCard({
  project,
  onPerson,
  selectedPerson,
}: {
  project: CreditProject
  onPerson: (person: string, name: string) => void
  selectedPerson?: string
}) {
  // In a wide card a short section (one or two people, like a project manager) takes a whole row instead of half of
  // it; the longer ones sit side by side. It depends on the content, not on where the section is
  const isFull = ({ title, entries }: CreditGroup) => project.wide && (!title || entries.length <= SHORT_SECTION)
  return (
    <div className={card}>
      <h3 className={cn("typo-title-large wrap-anywhere lg:typo-headline-medium", accent)}>
        {project.href ? (
          <Link href={project.href} className={cn("inline-flex items-baseline gap-1", interaction)}>
            {project.title}
            <FiArrowUpRight aria-hidden className="nudge-out size-4 shrink-0 self-center" />
          </Link>
        ) : (
          project.title
        )}
      </h3>
      <div className={cn("grid gap-x-6 gap-y-5 lg:gap-y-6", project.wide && "md:grid-cols-2")}>
        {readingOrder(project.groups, isFull).map((group) => {
          const { id, title, icon, entries } = group
          const full = isFull(group)
          const Icon = icon && groupIcons[icon]
          return (
            <div key={id} className={cn("flex min-w-0 flex-col gap-3 lg:gap-4", full && "md:col-span-2")}>
              {title && (
                <h4 className="typo-title-large flex items-center gap-2">
                  {Icon && <Icon aria-hidden className="size-5 shrink-0" />}
                  {title}
                </h4>
              )}
              <CreditChips
                entries={entries}
                onPerson={onPerson}
                selectedPerson={selectedPerson}
                compact={!project.wide}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function AcknowledgementsDirectory({ data }: { data: Acknowledgements }) {
  const t = useTranslations("ringraziamenti")
  const locale = useLocale()
  const [tab, setTab] = useState("project")
  const [query, setQuery] = useState("")
  const [selectedPerson, setSelectedPerson] = useState<string>()
  const focusPerson = useRef<string | null>(null)
  const search = useRef<HTMLInputElement>(null)
  const projects = filterDirectory(createDirectory(data, locale), query, selectedPerson)
  const people = groupByPerson(projects)

  /** Picking a person shows what they did, by person; picking them again shows everyone */
  function setPerson(id: string, name: string) {
    const unpick = id === selectedPerson
    setSelectedPerson(unpick ? undefined : id)
    setQuery(unpick ? "" : name)
    if (!unpick) setTab("person")
  }

  /** A chip of the project view: picks the person, and picking them again lets go of them */
  function openPerson(id: string, name: string) {
    if (id === selectedPerson) return clearSearch()
    focusPerson.current = id
    setSelectedPerson(id)
    setQuery(name)
    setTab("person")
  }

  function changeQuery(value: string) {
    setSelectedPerson(undefined)
    setQuery(value)
  }

  /**
   * Lets go of the search and of the person picked. The button that asked for it goes away with them (and a card may
   * leave the list), so the keyboard focus moves to the search field first, where the next query is typed.
   */
  function clearSearch() {
    search.current?.focus()
    changeQuery("")
  }

  const empty = (
    <EmptyState
      icon={FiSearch}
      action={
        <Button variant="tertiary" onClick={clearSearch}>
          {t("directory.clear")}
        </Button>
      }
    >
      {t("directory.empty")}
    </EmptyState>
  )

  return (
    <Glass className={cn(panel, "p-3 sm:p-5 lg:p-6")}>
      <Tabs value={tab} onValueChange={setTab} className="gap-5 lg:gap-9">
        <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
          <div className="min-w-0 flex-1 sm:max-w-103">
            <Input
              ref={search}
              type="search"
              icon={<FiSearch className="size-5" />}
              aria-label={t("directory.search")}
              placeholder={t("directory.search")}
              value={query}
              onChange={(event) => changeQuery(event.target.value)}
              // The browser's own clear button only empties the text: this one also lets go of the person picked
              className="[&::-webkit-search-cancel-button]:appearance-none"
              end={
                (query || selectedPerson) && (
                  <button
                    type="button"
                    aria-label={t("directory.clear")}
                    title={t("directory.clear")}
                    onClick={clearSearch}
                    className="-me-2 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-text-secondary outline-none transition-colors hover:bg-white/70 hover:text-text-primary focus-visible:ring-2 focus-visible:ring-blue-secondary"
                  >
                    <FiX aria-hidden className="size-5" />
                  </button>
                )
              }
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
            <div className={stack}>
              {rows(projects).map((row) =>
                Array.isArray(row) ? (
                  <div key={row.map(({ id }) => id).join("-")} className={grid}>
                    {row.map((project) => (
                      <ProjectCard
                        key={project.id}
                        project={project}
                        onPerson={openPerson}
                        selectedPerson={selectedPerson}
                      />
                    ))}
                  </div>
                ) : (
                  <ProjectCard key={row.id} project={row} onPerson={openPerson} selectedPerson={selectedPerson} />
                )
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="person" className="focus-visible:ring-inset">
          {people.length === 0 ? (
            empty
          ) : (
            <div className={grid}>
              {people.map(({ id, name, contributions }) => (
                <div key={id} className={card}>
                  <h3 className={cn("typo-title-large wrap-anywhere lg:typo-headline-medium", accent)}>
                    <button
                      type="button"
                      aria-pressed={selectedPerson === id}
                      className={cn("text-start", interaction)}
                      ref={(button) => {
                        if (button && focusPerson.current === id) {
                          focusPerson.current = null
                          button.focus()
                        }
                      }}
                      onClick={() => setPerson(id, name)}
                    >
                      {name}
                    </button>
                  </h3>
                  <CreditChips entries={[...contributions.values()]} compact />
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </Glass>
  )
}
