import type { IconType } from "react-icons"
import { FaAndroid, FaApple, FaGithub, FaLinux, FaTelegram, FaWindows } from "react-icons/fa6"
import { FiGlobe, FiMonitor, FiSmartphone } from "react-icons/fi"
import type { Locale } from "@/i18n/config"
import type { Messages } from "@/i18n/messages"
import type { ApiOutput } from "@/types"

export type Project = ApiOutput["web"]["projects"]["getAllProjects"][number]

export type ProjectResourceKind = keyof Messages["progetti"]["resources"]

/**
 * A way to use or get a project: a download for a platform, the web app or the source code. `label` names it beside
 * its kind, in the page's language, to tell apart two of the same kind ("x64", "ARM64"); `key` tells apart two with
 * the same kind and address.
 */
export type ProjectResource = { key: string; kind: ProjectResourceKind; label: string | null; href: string }

/** The icon of each kind of resource; its title, description and call to action are in the `progetti.resources` messages */
export const resourceIcons: Record<ProjectResourceKind, IconType> = {
  web: FiGlobe,
  telegram: FaTelegram,
  windows: FaWindows,
  macos: FaApple,
  linux: FaLinux,
  android: FaAndroid,
  ios: FaApple,
  source: FaGithub,
}

/** A project as its own page loads it: with the links and downloads set in the admin dashboard */
export type ProjectWithResources = NonNullable<ApiOutput["web"]["projects"]["getProject"]>

/**
 * A resource's label in `locale`, else the one in the other language: the dashboard lets either be left empty, and a
 * label is what tells apart two downloads for the same platform
 */
function resourceLabel({ labelIt, labelEn }: { labelIt: string | null; labelEn: string | null }, locale: Locale) {
  return (locale === "it" ? labelIt || labelEn : labelEn || labelIt) || null
}

/** A resource's address written out in full ("https:host/path" stays off the site), or `null` if it isn't http(s) */
function resourceHref(url: string) {
  if (!URL.canParse(url)) return null
  const { href, protocol } = new URL(url)
  return protocol === "https:" || protocol === "http:" ? href : null
}

/** "Windows · ARM64": a resource's kind, and its label when it has one */
export function resourceTitle(kindTitle: string, resource: ProjectResource) {
  return resource.label ? `${kindTitle} · ${resource.label}` : kindTitle
}

/**
 * The ways to use or get a project, in the order set in the admin dashboard. A project without any falls back to its
 * `link`, classified by its host: a repository, a Telegram bot or channel, or else the web app.
 */
export function getProjectResources(project: Project | ProjectWithResources, locale: Locale): ProjectResource[] {
  // The backend checks each address, but one it let through must not take down every page that lists projects
  const resources = ("resources" in project ? project.resources : []).flatMap((resource) => {
    const href = resourceHref(resource.url)
    if (!href) return []
    return [{ key: String(resource.id), kind: resource.kind, label: resourceLabel(resource, locale), href }]
  })
  if (resources.length > 0) return resources
  if (!project.link) return []
  const kind = /^https:\/\/(github\.com|gitlab\.com)\//.test(project.link)
    ? "source"
    : /^https:\/\/t\.me\//.test(project.link)
      ? "telegram"
      : "web"
  return [{ key: "link", kind, label: null, href: project.link }]
}

/** The downloads that make a project a desktop app, and those that make it a mobile one */
const PLATFORMS = {
  desktop: ["windows", "macos", "linux"],
  mobile: ["android", "ios"],
} as const satisfies Record<string, ProjectResourceKind[]>

export type ProjectPlatform = keyof typeof PLATFORMS

export const platformIcons: Record<ProjectPlatform, IconType> = { desktop: FiMonitor, mobile: FiSmartphone }

/**
 * What a project's card names: its first resource's kind, or the whole platform when that first resource is a
 * download and the project has one for another system of the same platform too (WeBeep Sync is a desktop app, not
 * a Windows one, though Windows comes first).
 */
export function projectSummary(
  resources: ProjectResource[]
): { platform: ProjectPlatform } | { resource: ProjectResource } | null {
  const [first] = resources
  if (!first) return null
  for (const [platform, kinds] of Object.entries(PLATFORMS) as [ProjectPlatform, readonly ProjectResourceKind[]][]) {
    if (!kinds.includes(first.kind)) continue
    if (new Set(resources.filter((resource) => kinds.includes(resource.kind)).map((r) => r.kind)).size > 1)
      return { platform }
  }
  return { resource: first }
}
