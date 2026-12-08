/** The backend's slug rule for projects, lowercase words joined by `-`; it also wants a letter, so digits alone are an old id */
const PROJECT_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** How a project is asked for: by its slug, or by the number that named its page before the slugs */
export type ProjectKey = { id: number } | { slug: string }

/**
 * The project a `/progetti/<param>` address asks for, or `null` when it can't name one. Digits alone are the old address
 * by id (`17`; `+17` or ` 17` name nothing); anything else must follow the slug rule, so the backend is never
 * asked for what it would only reject.
 */
export function projectKey(param: string): ProjectKey | null {
  if (/^[0-9]+$/.test(param)) {
    const id = Number(param)
    return Number.isSafeInteger(id) ? { id } : null
  }
  if (param.length > 100 || !PROJECT_SLUG.test(param)) return null
  return { slug: param }
}

/** The address of a project's page */
export const projectPath = (project: { slug: string }) => `/progetti/${project.slug}`
