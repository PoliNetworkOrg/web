import { trpc } from "@/lib/backend.server"
import type { ProjectKey } from "@/lib/projects"
import { backendRequest } from "@/queries/backend-request.server"

const PROJECTS_TIMEOUT_MS = 15_000

export function getAllProjects() {
  return backendRequest("projects", loadProjects)
}

async function loadProjects() {
  const controller = new AbortController()
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    // Race the whole query, including token acquisition, which may not respond to the abort signal.
    const deadline = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        const error = new Error("Fetching projects timed out")
        controller.abort(error)
        reject(error)
      }, PROJECTS_TIMEOUT_MS)
    })
    return await Promise.race([
      trpc.web.projects.getAllProjects.query(undefined, { signal: controller.signal }),
      deadline,
    ])
  } finally {
    clearTimeout(timer)
  }
}

/**
 * One project, by id or by slug, with the ways to use or get it, or `null` when it doesn't exist. If the project can't
 * be read on its own (a backend without `getProject`, or a resource it can't return), it comes from the projects list.
 */
export async function getProject(key: ProjectKey) {
  try {
    return await trpc.web.projects.getProject.query(key)
  } catch (error) {
    console.error("Failed to fetch project", error)
    const projects = await getAllProjects()
    return projects.find((project) => ("id" in key ? project.id === key.id : project.slug === key.slug)) ?? null
  }
}
