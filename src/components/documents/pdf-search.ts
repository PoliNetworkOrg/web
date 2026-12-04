function escapeHtml(text: string) {
  return text.replace(
    /[&<>"']/g,
    (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character] ?? character
  )
}

function searchExpression(query: string) {
  return new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")
}

/** How many times the term appears in a page's text, counted the way the highlights mark it */
export function countPdfMatches(text: string, query: string) {
  if (!query) return 0
  return Array.from(text.matchAll(searchExpression(query))).length
}

// React-PDF inserts this string as HTML, so PDF text and search terms must be escaped.
export function highlightPdfText(text: string, query: string) {
  if (!query) return escapeHtml(text)
  const expression = searchExpression(query)
  let result = ""
  let offset = 0
  for (const match of text.matchAll(expression)) {
    result += `${escapeHtml(text.slice(offset, match.index))}<mark>${escapeHtml(match[0])}</mark>`
    offset = match.index + match[0].length
  }
  return result + escapeHtml(text.slice(offset))
}
