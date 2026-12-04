import { trpc } from "@/lib/backend.server"
import type { ProjectKey } from "@/lib/projects"

export async function getAllProjects() {
  try {
    return await trpc.web.projects.getAllProjects.query()
  } catch (error) {
    console.error("Failed to fetch projects", error)
    return []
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
