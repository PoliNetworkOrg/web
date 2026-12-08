import type { Locale } from "@/i18n/config"
import { inLocale } from "@/i18n/localized"
import { projectPath } from "@/lib/projects"
import type { ApiOutput } from "@/types"
import { projectContributors, websiteGroups } from "./constants"

type Acknowledgements = ApiOutput["web"]["acknowledgements"]["getAll"]
type WebsiteGroup = Acknowledgements["website"][number]
type ProjectKey = keyof typeof projectContributors
type GroupKey = keyof typeof websiteGroups
type RoleKey = Extract<(typeof websiteGroups)[GroupKey]["entries"][number], { role: string }>["role"]

type Credit = { id: string | number; name: string; detail?: string; href?: string }

export type ProjectCatalog = readonly { slug: string; title: string }[]

export type CreditProject = {
  id: string
  title: string
  href?: string
  groups: {
    id: string | number
    entries: Credit[]
    title?: string
    icon?: WebsiteGroup["icon"]
  }[]
}

type DirectoryMessage =
  | "projects.other"
  | "projects.website"
  | `projects.${ProjectKey}`
  | `groups.${GroupKey}`
  | `roles.${RoleKey}`

export const personKey = (name: string) => name.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase()
const searchable = (name: string) => personKey(name).normalize("NFD").replace(/\p{M}/gu, "")
const catalogKey = (name: string) => searchable(name).replace(/[^a-z0-9]/g, "")

const catalogNames = {
  website: ["Redesign sito web", "Website redesign", "web"],
  webeepSync: ["WeBeep Sync"],
  auth: ["PoliNetwork Auth"],
  infrastructure: ["Infrastruttura", "Infrastructure"],
  telegramBot: ["Bot Telegram", "Telegram Bot"],
  liveAudience: ["Live Audience"],
  backend: ["PoliNetwork Backend", "Backend"],
  adminDashboard: ["Dashboard Admin", "Admin Dashboard", "PoliNetwork Admin"],
  aule: ["PoliAule", "Aule"],
} satisfies Record<ProjectKey | "website", string[]>

export function createDirectory(
  data: Acknowledgements | null,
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
  const hrefFor = (id: ProjectKey | "website") => {
    for (const name of catalogNames[id]) {
      const match = catalog.get(catalogKey(name))
      if (match) return projectPath(match)
    }
  }

  const localizedCredit = ({ id, name, detail, detailEn }: WebsiteGroup["entries"][number]): Credit => ({
    id,
    name,
    detail: inLocale(detail, detailEn, locale),
  })

  // Only use the design's website credits when the request fails. An empty response is an admin decision.
  const groups = data
    ? data.website.map(({ id, title, titleEn, icon, entries }) => ({
        id,
        title: inLocale(title, titleEn, locale),
        icon,
        entries: entries.map(localizedCredit),
      }))
    : (Object.keys(websiteGroups) as GroupKey[]).map((id) => ({
        id,
        title: translate(`groups.${id}`),
        icon: websiteGroups[id].icon,
        entries: websiteGroups[id].entries.map((entry) => ({
          id: entry.name,
          name: entry.name,
          detail: "role" in entry ? translate(`roles.${entry.role}`) : undefined,
        })),
      }))

  const projects = (Object.keys(projectContributors) as ProjectKey[]).map(
    (id): CreditProject => ({
      id,
      title: translate(`projects.${id}`),
      href: hrefFor(id),
      groups: [{ id, entries: projectContributors[id].map((name) => ({ id: name, name })) }],
    })
  )

  const projectPeople = new Set(Object.values(projectContributors).flat().map(personKey))
  // Legacy project credits have no project ID. Keep additional names and any notes provided by the dashboard.
  const otherCredits = (data?.projects ?? [])
    .filter(({ name, detail, detailEn }) => detail || detailEn || !projectPeople.has(personKey(name)))
    .map(localizedCredit)

  return [
    { id: "website", title: translate("projects.website"), href: hrefFor("website"), groups },
    ...projects,
    { id: "other", title: translate("projects.other"), groups: [{ id: "other", entries: otherCredits }] },
  ].filter((project) => project.groups.some(({ entries }) => entries.length > 0))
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
      for (const { name, detail } of group.entries) {
        const id = personKey(name)
        const person = people.get(id) ?? { id, name, contributions: new Map<string, Credit>() }
        const contributionId = JSON.stringify([project.id, detail || ""])
        person.contributions.set(contributionId, {
          id: contributionId,
          name: project.title,
          detail,
          href: project.href,
        })
        people.set(id, person)
      }
    }
  }
  // As in the Figma, the people with the most contributions come first; the sort keeps the directory order otherwise.
  return [...people.values()].sort((a, b) => b.contributions.size - a.contributions.size)
}
