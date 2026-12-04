import { trpc } from "@/lib/backend.server"

export async function getAllProjects() {
  try {
    return await trpc.web.projects.getAllProjects.query()
  } catch (error) {
    console.error("Failed to fetch projects", error)
    return []
  }
}

/** One project with the ways to use or get it, or `null` when it doesn't exist or the backend can't be reached */
export async function getProject(id: number) {
  try {
    return await trpc.web.projects.getProject.query({ id })
  } catch (error) {
    console.error("Failed to fetch project", error)
    return null
  }
}
