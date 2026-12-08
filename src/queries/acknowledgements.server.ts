import { callBackend } from "@/lib/backend.server"
import { acknowledgementsSchema } from "./acknowledgements.contract"
import { getAllProjects } from "./projects.server"

/** The thanks page's projects, or `null` when the backend could not be reached: the page then says so. */
async function getCredits() {
  try {
    return acknowledgementsSchema.parse(await callBackend("web.acknowledgements.list"))
  } catch (error) {
    console.error("Failed to fetch acknowledgements", error)
    return null
  }
}

export async function getAcknowledgements() {
  const [acknowledgements, projects] = await Promise.all([getCredits(), getAllProjects()])
  const projectCatalog = projects.map(({ slug, title }) => ({ slug, title }))
  return { acknowledgements, projectCatalog }
}
