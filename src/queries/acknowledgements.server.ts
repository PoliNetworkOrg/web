import { trpc } from "@/lib/backend.server"
import { getAllProjects } from "./projects.server"

async function getCredits() {
  try {
    return await trpc.web.acknowledgements.getAll.query()
  } catch (error) {
    console.error("Failed to fetch acknowledgements", error)
    return { website: [], projects: [] }
  }
}

export async function getAcknowledgements() {
  const [acknowledgements, projects] = await Promise.all([getCredits(), getAllProjects()])
  const projectCatalog = projects.map(({ slug, title }) => ({ slug, title }))
  return { acknowledgements, projectCatalog }
}
