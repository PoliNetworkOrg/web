export type DocumentItem = {
  /** Stable id in the site's URLs: `/documenti/view/<slug>` and `/documenti/file/<slug>`. */
  slug: string
  title: string
  description?: string | null
  /** Where the latest PDF lives: the backend's blob storage, or GitHub for the fallback catalog. */
  source: string
  /** Latest version, when the document comes from the backend. */
  version?: string
  /** ISO date (YYYY-MM-DD) of the latest version. */
  date?: string
  /**
   * In the admin's "Non pubblicati" category: in force, but not listed on /documenti nor indexed. It opens only from
   * its link, such as a form's privacy notice.
   */
  unlisted?: true
}

export type DocumentCategory = {
  id: string
  title: string
  description: string
  documents: DocumentItem[]
}
