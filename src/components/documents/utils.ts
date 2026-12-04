import type { DocumentItem } from "./types"

export function getDocumentViewerHref(document: DocumentItem) {
  return `/documenti/view/${document.slug}`
}

/** Same-origin URL of the PDF: the viewer can read it without CORS and `download` saves it instead of navigating. */
export function getDocumentFileHref(document: DocumentItem) {
  const path = `/documenti/file/${document.slug}`
  // A different version also makes PDF.js reload when navigating to an updated document.
  return document.version ? `${path}?v=${encodeURIComponent(document.version)}` : path
}

/** HTML id of a category's section: prefixed so a category slug can't collide with other ids on the page. */
export function getCategoryAnchor(id: string) {
  return `documenti-categoria-${id}`
}

export function getCategoryHeadingId(id: string) {
  return `documenti-titolo-${id}`
}

/** Bound both canvas dimensions to keep large or unusually tall pages within mobile canvas budgets. */
export function getPdfPixelRatio(width: number, height: number, devicePixelRatio: number) {
  return Math.min(devicePixelRatio, 2, 4096 / Math.max(width, height))
}

/** The viewer's measures in CSS pixels, as its classes draw them: buttons, gaps, the margin around the page */
const CONTROL = 36
const GAP = 8
const PAGE_MARGIN = 16

/**
 * Whether the viewer's tools go in a column right of the page rather than a row above it: whichever shows the whole
 * page bigger. The column costs width and the row height, so a portrait page on a landscape screen gets the column, and
 * a landscape page, which runs out of width first, keeps the row. `space` is the viewer's area; the thumbnails open
 * over the page, so they take none of it.
 */
export function prefersSideTools(space: { width: number; height: number }, page: { width: number; height: number }) {
  const width = space.width - PAGE_MARGIN
  const height = space.height - PAGE_MARGIN
  const fit = (w: number, h: number) => Math.min(w / page.width, h / page.height)
  return fit(width - CONTROL - GAP, height) >= fit(width, height - CONTROL - GAP)
}

/**
 * Whether two whole pages fit side by side, beside the column of tools, each at least 80% as big as a page shown alone:
 * below that, two pages side by side are too small to read.
 */
export function fitsTwoPages(space: { width: number; height: number }, page: { width: number; height: number }) {
  const width = space.width - CONTROL - GAP - PAGE_MARGIN
  const height = space.height - PAGE_MARGIN
  const alone = Math.min(width / page.width, height / page.height)
  const paired = Math.min((width - GAP) / 2 / page.width, height / page.height)
  return paired >= 0.8 * alone
}

export function getDocumentFileName(document: DocumentItem) {
  return `${document.slug}.pdf`
}
