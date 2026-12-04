import type { IconType } from "react-icons"
import { FaAndroid, FaApple, FaGithub, FaLinux, FaTelegram, FaWindows } from "react-icons/fa6"
import { FiGlobe } from "react-icons/fi"
import type { Messages } from "@/i18n/messages"
import type { ApiOutput } from "@/types"

export type Project = ApiOutput["web"]["projects"]["getAllProjects"][number]

export type ProjectResourceKind = keyof Messages["progetti"]["resources"]

/**
 * A way to use or get a project: a download for a platform, the web app or the source code. `key` tells apart two
 * resources with the same kind and address.
 */
export type ProjectResource = { key: string; kind: ProjectResourceKind; href: string }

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
 * The ways to use or get a project, in the order set in the admin dashboard. A project without any, or one from the
 * projects list (which doesn't carry them), falls back to its `link`, classified by its host: a repository, a Telegram
 * bot or channel, or else the web app.
 */
export function getProjectResources(project: Project | ProjectWithResources): ProjectResource[] {
  if ("resources" in project && project.resources.length > 0) {
    // The backend checks that each address is http(s); written out in full, "https:host/path" stays off the site
    return project.resources.map(({ id, kind, url }) => ({ key: String(id), kind, href: new URL(url).href }))
  }
  if (!project.link) return []
  const kind = /^https:\/\/(github\.com|gitlab\.com)\//.test(project.link)
    ? "source"
    : /^https:\/\/t\.me\//.test(project.link)
      ? "telegram"
      : "web"
  return [{ key: "link", kind, href: project.link }]
}
