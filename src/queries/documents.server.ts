import type { DocumentCategory, DocumentItem } from "@/components/documents/types"
import { trpc } from "@/lib/backend.server"
/**
 * Only the documents published from the admin dashboard: nothing is hard-coded, so the page never lists a document
 * the association hasn't uploaded. `backendUnavailable` tells "nothing published" apart from "couldn't ask".
 */
export type Catalog = { categories: DocumentCategory[]; backendUnavailable: boolean }

async function loadCatalog(signal?: AbortSignal): Promise<Catalog> {
  try {
    const catalog = await trpc.web.documents.getCatalog.query(undefined, { signal })
    const categories = catalog.map((category) => ({
      id: category.slug,
      title: category.title,
      description: category.description,
      documents: category.documents.map((document) => ({
        slug: document.slug,
        title: document.title,
        description: document.description,
        source: document.latest.file,
        version: document.latest.version,
        date: document.latest.date,
      })),
    }))
    return { categories, backendUnavailable: false }
  } catch (error) {
    console.error("Failed to fetch documents", error)
    return { categories: [], backendUnavailable: true }
  }
}

export async function getDocumentCatalog(signal?: AbortSignal): Promise<Catalog> {
  return loadCatalog(signal)
}

/** The backend's slug rule: anything else cannot name a document, and would only be rejected as bad input. */
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/**
 * A document outside the public catalog, from the admin's "Non pubblicati" category: the backend still serves it by
 * slug, so its link works. Null when there is no such document (or it has no version yet).
 */
async function findUnlistedDocument(slug: string): Promise<DocumentItem | null> {
  if (slug.length > 100 || !SLUG.test(slug)) return null
  const document = await trpc.web.documents.getDocument.query({ slug })
  if (!document) return null
  return {
    slug: document.slug,
    title: document.title,
    description: document.description,
    source: document.latest.file,
    version: document.latest.version,
    date: document.latest.date,
    unlisted: true,
  }
}

/** `backendUnavailable` tells a missing document apart from one the backend couldn't be asked about. */
export async function findDocument(slug: string): Promise<{ document?: DocumentItem; backendUnavailable: boolean }> {
  const { categories, backendUnavailable } = await loadCatalog()
  const listed = categories.flatMap((category) => category.documents).find((item) => item.slug === slug)
  if (listed || backendUnavailable) return { document: listed, backendUnavailable }
  try {
    return { document: (await findUnlistedDocument(slug)) ?? undefined, backendUnavailable: false }
  } catch (error) {
    console.error(`Failed to fetch document ${slug}`, error)
    return { document: undefined, backendUnavailable: true }
  }
}
