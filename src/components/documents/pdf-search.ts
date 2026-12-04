function escapeHtml(text: string) {
  return text.replace(
    /[&<>"']/g,
    (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character] ?? character
  )
}

/** The part of one piece of a page's text that a match covers: a match across pieces has one in each */
export type PdfMatchSegment = { start: number; end: number; match: number }

/** A page's pieces of text, as PDF.js reads them: the text layer draws each one apart */
export type PdfTextItem = { str: string; hasEOL?: boolean }

/**
 * Finds the term in a page's text, literal and case-insensitive. The pieces are joined first, so a match split across
 * them is still found; each match is numbered from `firstMatch` and cut into the parts each piece holds.
 */
export function findPdfMatches(items: PdfTextItem[], query: string, firstMatch = 0) {
  const segments = new Map<number, PdfMatchSegment[]>()
  if (!query) return { count: 0, segments }
  const starts: number[] = []
  let text = ""
  for (const item of items) {
    starts.push(text.length)
    text += item.str + (item.hasEOL ? "\n" : "")
  }
  const expression = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")
  let count = 0
  let index = 0
  for (const found of text.matchAll(expression)) {
    const match = firstMatch + count++
    const end = found.index + found[0].length
    // The pieces are in order: the first one this match touches is at or after the last match's
    while (index < items.length - 1 && (starts[index + 1] ?? 0) <= found.index) index++
    for (let item = index; item < items.length && (starts[item] ?? 0) < end; item++) {
      const from = Math.max(found.index - (starts[item] ?? 0), 0)
      const to = Math.min(end - (starts[item] ?? 0), items[item]?.str.length ?? 0)
      if (to > from) segments.set(item, [...(segments.get(item) ?? []), { start: from, end: to, match }])
    }
  }
  return { count, segments }
}

// React-PDF inserts this string as HTML, so PDF text must be escaped.
export function highlightPdfText(text: string, segments: PdfMatchSegment[] = []) {
  let result = ""
  let offset = 0
  for (const { start, end, match } of segments) {
    result += `${escapeHtml(text.slice(offset, start))}<mark data-match="${match}">${escapeHtml(text.slice(start, end))}</mark>`
    offset = end
  }
  return result + escapeHtml(text.slice(offset))
}
