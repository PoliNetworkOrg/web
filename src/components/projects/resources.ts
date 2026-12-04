import type { IconType } from "react-icons"
import { FaAndroid, FaApple, FaGithub, FaLinux, FaTelegram, FaWindows } from "react-icons/fa6"
import { FiGlobe } from "react-icons/fi"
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
 * A resource's label in `locale`: the English one falls back to the Italian one, like `localized`. Italian and English
 * labels come after 10.16.0 (PoliNetworkOrg/backend#188): until that release, the types don't have them yet.
 */
function resourceLabel(resource: object, locale: Locale) {
  const { labelIt, labelEn } = resource as { labelIt?: string | null; labelEn?: string | null }
  if (!labelIt) return null
  return locale === "it" ? labelIt : labelEn || labelIt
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
  if ("resources" in project && project.resources.length > 0) {
    // The backend checks that each address is http(s); written out in full, "https:host/path" stays off the site
    return project.resources.map((resource) => ({
      key: String(resource.id),
      kind: resource.kind,
      label: resourceLabel(resource, locale),
      href: new URL(resource.url).href,
    }))
  }
  if (!project.link) return []
  const kind = /^https:\/\/(github\.com|gitlab\.com)\//.test(project.link)
    ? "source"
    : /^https:\/\/t\.me\//.test(project.link)
      ? "telegram"
      : "web"
  return [{ key: "link", kind, label: null, href: project.link }]
}
