import type React from "react"

const LINK_CLASS =
  "rounded-sm text-blue-secondary decoration-1 underline-offset-4 outline-none transition-colors duration-200 hover:text-blue-primary hover:underline focus-visible:underline focus-visible:ring-2 focus-visible:ring-blue-secondary"

// A web address inside the text; trailing punctuation belongs to the sentence, not to the address
const URL_PATTERN = /https?:\/\/[^\s<>"«»]+[^\s<>"«».,;:!?)\]’”]/g
// A whole line in the form "Title: https://…", as the editors write the useful links under an answer
const TITLED_LINK_LINE = /^(.+?): (https?:\/\/\S+)$/

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
      {children}
    </a>
  )
}

function linkifyLine(line: string, lineStart: number): React.ReactNode[] {
  const titled = TITLED_LINK_LINE.exec(line)
  if (titled?.[1] && titled[2]) {
    return [
      <ExternalLink key={lineStart} href={titled[2]}>
        {titled[1]}
      </ExternalLink>,
    ]
  }

  const parts: React.ReactNode[] = []
  let last = 0
  for (const match of line.matchAll(URL_PATTERN)) {
    const start = match.index ?? 0
    if (start > last) parts.push(line.slice(last, start))
    parts.push(
      <ExternalLink key={lineStart + start} href={match[0]}>
        {match[0]}
      </ExternalLink>
    )
    last = start + match[0].length
  }
  if (last < line.length) parts.push(line.slice(last))
  return parts
}

/** An FAQ answer: plain text with the editors' line breaks, where web addresses become links */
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
