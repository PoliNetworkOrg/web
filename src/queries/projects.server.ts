import { trpc } from "@/lib/backend.server"

export async function getAllProjects() {
  try {
    return await trpc.web.projects.getAllProjects.query()
  } catch (error) {
    console.error("Failed to fetch projects", error)
    return []
  }
}

/**
 * One project with the ways to use or get it, or `null` when it doesn't exist. If the project can't be read on its own
 * (a backend without `getProject`, or a resource it can't return), it comes from the projects list, without resources.
 */
export async function getProject(id: number) {
  try {
    return await trpc.web.projects.getProject.query({ id })
  } catch (error) {
    console.error("Failed to fetch project", error)
    const projects = await getAllProjects()
    return projects.find((project) => project.id === id) ?? null
  }
}
