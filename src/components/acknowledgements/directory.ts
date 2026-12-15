import type { Locale } from "@/i18n/config"
import { inLocale } from "@/i18n/localized"
import type { AcknowledgementIcon, Acknowledgements } from "@/queries/acknowledgements.contract"

export type { Acknowledgements } from "@/queries/acknowledgements.contract"

/** A chip: a person's name with the small label under it (their tag), or one of their contributions */
export type Credit = { id: string | number; name: string; detail?: string; href?: string }

type PersonCredit = Credit & { person: string }

/**
 * A project card. `wide` projects (the ones with more than one section) take the full width with their sections side by side; the
 * others are narrower cards in a grid. The first group, without a title, holds the people listed directly under it.
 */
export type CreditProject = {
  id: number
  title: string
  href?: string
  wide: boolean
  groups: { id: string; title?: string; icon?: AcknowledgementIcon; entries: PersonCredit[] }[]
}

/** A card with a single section shows a few people, like the narrow ones: only more sections make it wide */
const isWide = (groups: CreditProject["groups"]) => groups.filter(({ title }) => title).length > 1

/** A person is their name: credits with the same name, whatever the spacing or case, are one person */
export const personKey = (name: string) => name.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase()
const searchable = (name: string) => personKey(name).normalize("NFD").replace(/\p{M}/gu, "")

/** Whether the admin dashboard lists anyone to thank */
export const hasCredits = (data: Acknowledgements) =>
  data.projects.some(
    (project) => project.credits.length > 0 || project.sections.some((section) => section.credits.length > 0)
  )

/**
 * The projects from the admin dashboard (Web › Ringraziamenti) as cards, in their order, without empty sections or
 * projects. A project links to the address set in the dashboard.
 */
export function createDirectory(data: Acknowledgements, locale: Locale): CreditProject[] {
  const credit = ({ id, name, tag, tagEn }: Acknowledgements["projects"][number]["credits"][number]): PersonCredit => ({
    id,
    name,
    person: personKey(name),
    detail: inLocale(tag, tagEn, locale) || undefined,
  })

  return data.projects
    .map((project) => {
      const sections = project.sections
        .filter((section) => section.credits.length > 0)
        .map((section) => ({
          id: `section-${section.id}`,
          title: inLocale(section.name, section.nameEn, locale),
          icon: section.icon ?? undefined,
          entries: section.credits.map(credit),
        }))
      const direct = project.credits.length
        ? [{ id: `project-${project.id}`, entries: project.credits.map(credit) }]
        : []
      const groups = [...direct, ...sections]
      return {
        id: project.id,
        title: inLocale(project.name, project.nameEn, locale),
        href: project.url || undefined,
        wide: isWide(groups),
        groups,
      }
    })
    .filter((project) => project.groups.length > 0)
}

/** The cards with only the people the search matches, or only the person picked; empty groups and cards go */
export function filterDirectory(projects: CreditProject[], query: string, selectedPerson?: string): CreditProject[] {
  const words = searchable(query).split(" ").filter(Boolean)
  if (!selectedPerson && words.length === 0) return projects

  return (
    projects
      .map((project) => ({
        ...project,
        groups: project.groups
          .map((group) => ({
            ...group,
            entries: group.entries.filter(({ name, person }) => {
              if (selectedPerson) return person === selectedPerson
              const text = searchable(name)
              return words.every((word) => text.includes(word))
            }),
          }))
          .filter(({ entries }) => entries.length > 0),
      }))
      .filter(({ groups }) => groups.length > 0)
      // The same rule as without a search: a wide card left with a single section is no wider than the others
      .map((project) => ({ ...project, wide: isWide(project.groups) }))
  )
}

/**
 * Every person once, with what they did: each project they appear in, linked as the project is, with the section and
 * their tag under it ("IT · Main dev"). The people with the most contributions come first; the sort keeps the order of
 * the page otherwise.
 */
export function groupByPerson(projects: CreditProject[]) {
  const people = new Map<string, { id: string; name: string; contributions: Map<string, Credit> }>()
  for (const project of projects) {
    for (const group of project.groups) {
      for (const { name, detail, person: id } of group.entries) {
        const person = people.get(id) ?? { id, name, contributions: new Map<string, Credit>() }
        const role = [group.title, detail].filter(Boolean).join(" · ") || undefined
        const contributionId = JSON.stringify([project.id, group.id, detail ?? ""])
        person.contributions.set(contributionId, {
          id: contributionId,
          name: project.title,
          detail: role,
          href: project.href,
        })
        people.set(id, person)
      }
    }
  }
  return [...people.values()].sort((a, b) => b.contributions.size - a.contributions.size)
}
