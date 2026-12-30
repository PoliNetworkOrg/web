import type {
  Definition,
  FootnoteDefinition,
  Link,
  LinkReference,
  List,
  Nodes,
  PhrasingContent,
  RootContent,
  Table,
} from "mdast"
import { fromMarkdown } from "mdast-util-from-markdown"
import { gfmFromMarkdown } from "mdast-util-gfm"
import { gfm } from "micromark-extension-gfm"
import { DEFAULT_LOCALE, LOCALES } from "@/i18n/config"
import {
  type ArticleBlock,
  type ArticleBody,
  type ArticleInline,
  type ArticleNote,
  articleImage,
  type PostImage,
} from "@/lib/articles"

/** The ids of what every page has around the article: a heading with the same words gets another one */
const SHARED_IDS = ["mobile-menu", "footer-legal", "footer-contacts"]

type Options = {
  images: PostImage[]
  /** The site's public origin: a full address inside it is not another site */
  siteOrigin: string
}

/**
 * Reads a post's Markdown (CommonMark with GFM, as the backend's `docs/blog.md` defines it) into what the page
 * draws. Raw HTML has no place in the result, and a link or an image the syntax doesn't allow leaves only its text or
 * nothing: the backend already refuses them, this is what makes the page safe on its own.
 */
export function parseArticleBody(markdown: string, { images, siteOrigin }: Options): ArticleBody {
  const root = fromMarkdown(markdown, { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] })
  const imagesById = new Map(images.map((image) => [image.id, image]))
  const definitions = new Map<string, Definition>()
  const noteDefinitions = new Map<string, FootnoteDefinition>()
  collectDefinitions(root)

  const headingIds = new Set(SHARED_IDS)
  const notes: (ArticleNote & { definition: FootnoteDefinition })[] = []
  const notesByIdentifier = new Map<string, (typeof notes)[number]>()

  const body = blocks(root.children)
  // A note can mention others, which are numbered after the ones in the text: the list grows while it is read
  for (const note of notes) note.blocks = blocks(note.definition.children)
  return { blocks: body, notes: notes.map(({ definition: _, ...note }) => note) }

  /** When a name is defined twice, the first counts */
  function collectDefinitions(node: Nodes) {
    if (node.type === "definition" && !definitions.has(node.identifier)) definitions.set(node.identifier, node)
    if (node.type === "footnoteDefinition" && !noteDefinitions.has(node.identifier)) {
      noteDefinitions.set(node.identifier, node)
    }
    if ("children" in node) for (const child of node.children) collectDefinitions(child)
  }

  function blocks(nodes: RootContent[]): ArticleBlock[] {
    return nodes.flatMap(block)
  }

  function block(node: RootContent): ArticleBlock[] {
    switch (node.type) {
      case "paragraph":
        return paragraph(node.children)
      case "heading": {
        const children = inlines(node.children)
        const text = textOf(children).trim()
        // The title is the page's only first-level heading
        const level = Math.max(node.depth, 2) as 2 | 3 | 4 | 5 | 6
        return children.length > 0 ? [{ type: "heading", level, id: headingId(text), text, children }] : []
      }
      case "list":
        return [list(node)]
      case "blockquote": {
        const quoted = blocks(node.children)
        return quoted.length > 0 ? [{ type: "quote", blocks: quoted }] : []
      }
      case "code":
        return [{ type: "code", value: node.value }]
      case "table":
        return table(node)
      case "thematicBreak":
        return [{ type: "divider" }]
      default:
        // Definitions show where they are used; raw HTML nowhere
        return []
    }
  }

  function list(node: List): ArticleBlock {
    return {
      type: "list",
      start: node.ordered ? (node.start ?? 1) : null,
      loose: node.spread === true || node.children.some((item) => item.spread),
      items: node.children.map((item) => ({ checked: item.checked ?? null, blocks: blocks(item.children) })),
    }
  }

  function table(node: Table): ArticleBlock[] {
    // Every row as wide as the first: GFM fills the cells that are missing and ignores the ones in excess, which are
    // left out before they are read, or the notes only they mention would be listed too
    const columns = node.children[0]?.children.length
    const [head, ...rows] = node.children.map((row) =>
      row.children.slice(0, columns).map((cell) => inlines(cell.children))
    )
    if (!head) return []
    return [
      {
        type: "table",
        align: head.map((_, column) => node.align?.[column] ?? null),
        head,
        rows: rows.map((row) => head.map((_, column) => row[column] ?? [])),
      },
    ]
  }

  /** The images written in a paragraph stand on their own, between the text before and the text after them */
  function paragraph(nodes: PhrasingContent[]): ArticleBlock[] {
    const result: ArticleBlock[] = []
    let text: PhrasingContent[] = []
    const endText = () => {
      const children = trimmed(inlines(text))
      if (children.length > 0) result.push({ type: "paragraph", children })
      text = []
    }
    for (const node of nodes) {
      const linked = node.type === "link" || node.type === "linkReference" ? node : undefined
      const only = linked?.children.length === 1 ? linked.children[0] : undefined
      const image = node.type === "image" ? node : only?.type === "image" ? only : undefined
      if (!image) {
        text.push(node)
        continue
      }
      endText()
      const source = imageOf(image.url)
      if (!source) continue
      result.push({
        type: "figure",
        image: articleImage(source),
        alt: image.alt ?? "",
        caption: image.title?.trim() || null,
        link: linked ? linkTo(addressOf(linked)) : null,
      })
    }
    endText()
    return result
  }

  function inlines(nodes: PhrasingContent[]): ArticleInline[] {
    return nodes.flatMap(inline)
  }

  function inline(node: PhrasingContent): ArticleInline[] {
    switch (node.type) {
      case "text":
        return [{ type: "text", value: node.value }]
      case "strong":
      case "emphasis":
      case "delete":
        return [{ type: node.type, children: inlines(node.children) }]
      case "inlineCode":
        return [{ type: "code", value: node.value }]
      case "break":
        return [{ type: "break" }]
      case "link":
      case "linkReference":
        return link(addressOf(node), node.children)
      case "image": {
        const source = imageOf(node.url)
        return source ? [{ type: "image", image: articleImage(source), alt: node.alt ?? "" }] : []
      }
      case "footnoteReference":
        return noteReference(node.identifier)
      default:
        return []
    }
  }

  function link(url: string, nodes: PhrasingContent[]): ArticleInline[] {
    const children = inlines(nodes)
    const target = linkTo(url)
    if (!target) return children
    // A note's number is a link too, and a link can't hold another one: it goes right after this one
    const { rest, notes: numbers } = withoutNoteReferences(children)
    // A link without anything to press would still take the keyboard's focus
    return rest.length > 0 ? [{ type: "link", ...target, children: rest }, ...numbers] : numbers
  }

  /** Written in the link, or in a definition elsewhere in the text */
  function addressOf(node: Link | LinkReference) {
    return node.type === "link" ? node.url : (definitions.get(node.identifier)?.url ?? "")
  }

  function linkTo(url: string) {
    if (/^https?:\/\//i.test(url)) {
      const origin = URL.parse(url)?.origin
      if (!origin) return null
      return { kind: origin === siteOrigin ? ("plain" as const) : ("external" as const), href: url }
    }
    if (/^mailto:\S+$/i.test(url)) return { kind: "plain" as const, href: url }
    // Browsers skip tabs and line breaks in an address and read `\` as `/`: `/\t/example.org` is another site
    const isPath =
      /^\/(?![/\\])/.test(url.replace(/[\t\r\n]/g, "")) && URL.parse(url, siteOrigin)?.origin === siteOrigin
    return isPath ? { kind: isPage(url) ? ("page" as const) : ("plain" as const), href: url } : null
  }

  function imageOf(url: string) {
    const id = /^image:([1-9]\d{0,9})$/.exec(url)?.[1]
    return id ? imagesById.get(Number(id)) : undefined
  }

  function noteReference(identifier: string): ArticleInline[] {
    let note = notesByIdentifier.get(identifier)
    if (!note) {
      const definition = noteDefinitions.get(identifier)
      if (!definition) return []
      note = { number: notes.length + 1, references: 0, blocks: [], definition }
      notes.push(note)
      notesByIdentifier.set(identifier, note)
    }
    note.references += 1
    return [{ type: "noteReference", number: note.number, reference: note.references }]
  }

  /**
   * The words of the heading, so its address can be read and stays the same when the text around it changes. A second
   * heading with the same words gets a number. Notes have a `:` in their ids, which no heading can have.
   */
  function headingId(text: string) {
    const words = text
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-|-$/g, "")
    const base = words || "sezione"
    let id = base
    for (let copy = 2; headingIds.has(id); copy++) id = `${base}-${copy}`
    headingIds.add(id)
    return id
  }
}

/**
 * Whether a path of the site is one of its pages. Files are loaded by the browser, and so is an address that already
 * names its language: the router would add the reader's.
 */
function isPage(path: string) {
  const [pathname = ""] = path.split(/[?#]/, 1)
  const [, first = ""] = pathname.split("/")
  const named = first === DEFAULT_LOCALE || LOCALES.some((locale) => locale === first)
  return !named && !pathname.startsWith("/documenti/file/") && !/\.[a-z0-9]+$/i.test(pathname)
}

function withoutNoteReferences(nodes: ArticleInline[]) {
  const rest: ArticleInline[] = []
  const notes: ArticleInline[] = []
  for (const node of nodes) {
    if (node.type === "noteReference") notes.push(node)
    else if ("children" in node) {
      const inner = withoutNoteReferences(node.children)
      notes.push(...inner.notes)
      if (inner.rest.length > 0) rest.push({ ...node, children: inner.rest })
    } else rest.push(node)
  }
  return { rest, notes }
}

export function textOf(nodes: ArticleInline[]): string {
  return nodes
    .map((node) => {
      if (node.type === "text" || node.type === "code") return node.value
      if (node.type === "break") return " "
      return "children" in node ? textOf(node.children) : ""
    })
    .join("")
}

/** Without the spaces and line breaks left at the edges by an image moved out of the paragraph */
function trimmed(nodes: ArticleInline[]): ArticleInline[] {
  const isSpace = (node: ArticleInline | undefined) =>
    node?.type === "break" || (node?.type === "text" && node.value.trim() === "")
  let start = 0
  let end = nodes.length
  while (start < end && isSpace(nodes[start])) start++
  while (end > start && isSpace(nodes[end - 1])) end--
  return nodes.slice(start, end)
}
