import type { Locale } from "@/i18n/config"
import { inLocale } from "@/i18n/localized"
import { projectPath } from "@/lib/projects"
import type { ApiOutput } from "@/types"

export type Acknowledgements = ApiOutput["web"]["acknowledgements"]["getAll"]
type WebsiteGroup = Acknowledgements["website"][number]

type Credit = { id: string | number; name: string; detail?: string; href?: string }

export type ProjectCatalog = readonly { slug: string; title: string }[]

export type CreditProject = {
  id: "website" | "projects"
  title: string
  href?: string
  groups: {
    id: string | number
    entries: Credit[]
    title?: string
    icon?: WebsiteGroup["icon"]
  }[]
}

type DirectoryMessage = "projects.website" | "projects.projects"

export const personKey = (name: string) => name.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase()
const searchable = (name: string) => personKey(name).normalize("NFD").replace(/\p{M}/gu, "")
const catalogKey = (name: string) => searchable(name).replace(/[^a-z0-9]/g, "")

/** The names the website redesign may have among the projects, to link its card to its page */
const WEBSITE_NAMES = ["Redesign sito web", "Website redesign", "web"]

/** Whether the admin dashboard lists anyone to thank */
export const hasCredits = (data: Acknowledgements) =>
  data.projects.length > 0 || data.website.some(({ entries }) => entries.length > 0)

/**
 * The credits from the admin dashboard (Web › Riconoscimenti) as project cards: the website redesign, with the
 * dashboard's groups, and the other projects, whose credits carry the project in their note.
 */
export function createDirectory(
  data: Acknowledgements,
  locale: Locale,
  translate: (key: DirectoryMessage) => string,
  projectCatalog: ProjectCatalog = []
): CreditProject[] {
  const catalog = new Map(
    projectCatalog.flatMap(
      (project) =>
        [
          [catalogKey(project.title), project],
          [catalogKey(project.slug), project],
        ] as const
    )
  )
  const hrefFor = (name: string | undefined) => {
    const match = name && catalog.get(catalogKey(name))
    return match ? projectPath(match) : undefined
  }

  const localizedCredit = ({ id, name, detail, detailEn }: WebsiteGroup["entries"][number]): Credit => ({
    id,
    name,
    detail: inLocale(detail, detailEn, locale) || undefined,
  })
  // A project credit's note names the project, so it links to the project's page when the catalog has it
  const projectCredit = (entry: WebsiteGroup["entries"][number]): Credit => {
    const credit = localizedCredit(entry)
    return { ...credit, href: hrefFor(credit.detail) }
  }

  const projects: CreditProject[] = [
    {
      id: "website",
      title: translate("projects.website"),
      href: WEBSITE_NAMES.map(hrefFor).find(Boolean),
      groups: data.website.map(({ id, title, titleEn, icon, entries }) => ({
        id,
        title: inLocale(title, titleEn, locale),
        icon,
        entries: entries.map(localizedCredit),
      })),
    },
    {
      id: "projects",
      title: translate("projects.projects"),
      groups: [{ id: "projects", entries: data.projects.map(projectCredit) }],
    },
  ]
  return projects.filter((project) => project.groups.some(({ entries }) => entries.length > 0))
}

export function filterDirectory(projects: CreditProject[], query: string, selectedPerson?: string): CreditProject[] {
  const words = searchable(query).split(" ").filter(Boolean)
  if (!selectedPerson && words.length === 0) return projects

  return projects
    .map((project) => ({
      ...project,
      groups: project.groups
        .map((group) => ({
          ...group,
          entries: group.entries.filter(({ name }) => {
            if (selectedPerson) return personKey(name) === selectedPerson
            const text = searchable(name)
            return words.every((word) => text.includes(word))
          }),
        }))
        .filter(({ entries }) => entries.length > 0),
    }))
    .filter(({ groups }) => groups.length > 0)
}

export function groupByPerson(projects: CreditProject[]) {
  const people = new Map<string, { id: string; name: string; contributions: Map<string, Credit> }>()
  for (const project of projects) {
    for (const group of project.groups) {
      for (const { name, detail, href } of group.entries) {
        const id = personKey(name)
        const person = people.get(id) ?? { id, name, contributions: new Map<string, Credit>() }
        // A project credit's note names what the person worked on: it is the contribution, linked to its project.
        // On the website the role group comes first, then the person's own note: "Designer · Design system".
        const contribution =
          project.id === "projects" && detail
            ? { name: detail, href }
            : {
                name: project.title,
                detail: [group.title, detail].filter(Boolean).join(" · ") || undefined,
                href: project.href,
              }
        const contributionId = JSON.stringify([project.id, contribution.name, contribution.detail ?? ""])
        person.contributions.set(contributionId, { id: contributionId, ...contribution })
        people.set(id, person)
      }
    }
  }
  // As in the Figma, the people with the most contributions come first; the sort keeps the directory order otherwise.
  return [...people.values()].sort((a, b) => b.contributions.size - a.contributions.size)
}
