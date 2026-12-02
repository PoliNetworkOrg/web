import type React from "react"

const LINK_CLASS =
  "wrap-anywhere rounded-sm text-blue-secondary decoration-1 underline-offset-4 outline-none transition-colors duration-200 hover:text-blue-primary hover:underline focus-visible:underline focus-visible:ring-2 focus-visible:ring-blue-secondary"

const URL_PATTERN = /https?:\/\/[^\s<>"«»]+/g
const TITLED_LINK_LINE = /^(.+?): (https?:\/\/\S+)$/

/** Sentence punctuation stays outside links; balanced parentheses and brackets belong to the URL. */
function urlEnd(value: string) {
  let url = value
  while (url) {
    const last = url.slice(-1)
    if (/[.,;:!?»’”]/.test(last)) {
      url = url.slice(0, -1)
      continue
    }
    const opening = last === ")" ? "(" : last === "]" ? "[" : null
    if (opening && url.split(last).length > url.split(opening).length) {
      url = url.slice(0, -1)
      continue
    }
    break
  }
  return url
}

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
      {children}
    </a>
  )
}

function linkifyLine(line: string, lineStart: number): React.ReactNode[] {
  const titled = TITLED_LINK_LINE.exec(line)
  if (titled?.[1] && titled[2] && !/https?:\/\//.test(titled[1])) {
    const href = urlEnd(titled[2])
    return [
      <ExternalLink key={lineStart} href={href}>
        {titled[1]}
      </ExternalLink>,
      titled[2].slice(href.length),
    ]
  }
  const parts: React.ReactNode[] = []
  let last = 0
  for (const match of line.matchAll(URL_PATTERN)) {
    const start = match.index ?? 0
    const href = urlEnd(match[0])
    if (start > last) parts.push(line.slice(last, start))
    parts.push(
      <ExternalLink key={lineStart + start} href={href}>
        {href}
      </ExternalLink>
    )
    last = start + href.length
  }
  if (last < line.length) parts.push(line.slice(last))
  return parts
}

/** Plain text remains escaped by React, with the editors' line breaks and clickable HTTP(S) addresses. */
export function FaqAnswer({ text }: { text: string }) {
  const nodes: React.ReactNode[] = []
  let offset = 0
  for (const [index, line] of text.split("\n").entries()) {
    if (index > 0) nodes.push("\n")
    nodes.push(...linkifyLine(line, offset))
    offset += line.length + 1
  }
  return <p className="whitespace-pre-line">{nodes}</p>
}
