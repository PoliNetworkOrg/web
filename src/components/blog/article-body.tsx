import { FiCornerLeftUp, FiHash } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { Image } from "@/components/image"
import { Link } from "@/components/link"
import type { ArticleBlock, ArticleInline, ArticleBody as Body } from "@/lib/articles"
import { cn } from "@/lib/utils"
import { ARTICLE_IMAGE_SIZES, ARTICLE_LINK } from "./layout"

const HEADINGS = {
  2: "typo-headline-medium pt-6",
  3: "typo-headline-small pt-4",
  4: "typo-headline-extrasmall pt-2",
  5: "typo-title-medium font-semibold",
  6: "typo-title-small font-semibold",
}

const ALIGN = { left: "text-left", center: "text-center", right: "text-right" }

/** A link the text of the article leads to: only a page of the site is opened by the router */
function ArticleLink({
  kind,
  href,
  className,
  children,
}: {
  kind: "page" | "external" | "plain"
  href: string
  className?: string
  children: React.ReactNode
}) {
  if (kind === "page") {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    )
  }
  const external = kind === "external"
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className={className}
    >
      {children}
    </a>
  )
}

/** The body of an article, drawn from what `parseArticleBody` read on the server. */
export function ArticleBody({ body }: { body: Body }) {
  const t = useTranslations("blog.body")
  return (
    <div className="typo-body-large wrap-anywhere flex w-full flex-col gap-6 text-text-primary">
      <Blocks blocks={body.blocks} />
      {body.notes.length > 0 && (
        <section aria-label={t("notes")} className="mt-6 border-slate-400/40 border-t pt-6">
          <ol className="typo-body-medium flex list-decimal flex-col gap-3 pl-6 marker:text-slate-600 dark:marker:text-slate-300">
            {body.notes.map((note) => (
              <li key={note.number} id={`fn:${note.number}`} className="scroll-mt-28 pl-1 target:font-medium">
                <div className="flex flex-col gap-2">
                  <Blocks blocks={note.blocks} />
                  <p className="flex gap-3">
                    {Array.from({ length: note.references }, (_, index) => index + 1).map((reference) => (
                      <a
                        key={reference}
                        href={`#${referenceId(note.number, reference)}`}
                        className={cn(ARTICLE_LINK, "inline-flex items-center gap-0.5")}
                      >
                        <FiCornerLeftUp aria-hidden className="size-4" />
                        {note.references > 1 && <span aria-hidden>{reference}</span>}
                        <span className="sr-only">{t("backToText", { number: note.number, reference })}</span>
                      </a>
                    ))}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  )
}

/** Notes have a `:` in their ids, so no heading of the article can have the same */
const referenceId = (note: number, reference: number) =>
  reference > 1 ? `fnref:${note}:${reference}` : `fnref:${note}`

function Blocks({ blocks, tight }: { blocks: ArticleBlock[]; tight?: boolean }) {
  return blocks.map((block, index) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: the text of an article never changes while it is shown
    <Block key={index} block={block} tight={tight} />
  ))
}

function Inlines({ nodes }: { nodes: ArticleInline[] }) {
  // biome-ignore lint/suspicious/noArrayIndexKey: as above
  return nodes.map((node, index) => <Inline key={index} node={node} />)
}

function Block({ block, tight }: { block: ArticleBlock; tight?: boolean }) {
  switch (block.type) {
    case "paragraph":
      // The items of a tight list are lines, not paragraphs
      return tight ? (
        <div>
          <Inlines nodes={block.children} />
        </div>
      ) : (
        <p>
          <Inlines nodes={block.children} />
        </p>
      )
    case "heading":
      return <Heading heading={block} />
    case "list":
      return <List list={block} />
    case "quote":
      return (
        <blockquote className="flex flex-col gap-4 rounded-r-lg border-blue-primary border-l-4 bg-background-blur py-4 pr-4 pl-5 dark:border-sky-300">
          <Blocks blocks={block.blocks} />
        </blockquote>
      )
    case "code":
      return <Code value={block.value} />
    case "table":
      return <Table table={block} />
    case "figure":
      return <Figure figure={block} />
    case "divider":
      return <hr className="my-4 border-slate-400/40" />
  }
}

function Heading({ heading }: { heading: Extract<ArticleBlock, { type: "heading" }> }) {
  const t = useTranslations("blog.body")
  const Tag = `h${heading.level}` as const
  return (
    <Tag id={heading.id} className={cn("group scroll-mt-28 text-pretty", HEADINGS[heading.level])}>
      <Inlines nodes={heading.children} />{" "}
      <a
        href={`#${heading.id}`}
        aria-label={t("anchor", { heading: heading.text })}
        className="inline-block rounded-sm align-middle text-blue-secondary opacity-0 outline-none transition-opacity focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-blue-secondary group-hover:opacity-100 dark:text-sky-300"
      >
        <FiHash aria-hidden className="size-[0.7em]" />
      </a>
    </Tag>
  )
}

function List({ list }: { list: Extract<ArticleBlock, { type: "list" }> }) {
  const t = useTranslations("blog.body")
  const items = list.items.map((item, index) => {
    const blocks = <Blocks blocks={item.blocks} tight={!list.loose} />
    return (
      <li
        // biome-ignore lint/suspicious/noArrayIndexKey: as above
        key={index}
        className={cn(item.checked === null ? "pl-1" : "-ml-6 flex list-none items-start gap-3")}
      >
        {item.checked === null ? (
          <div className={cn("flex flex-col", list.loose ? "gap-4" : "gap-2")}>{blocks}</div>
        ) : (
          <>
            <input
              type="checkbox"
              checked={item.checked}
              disabled
              aria-label={t(item.checked ? "done" : "toDo")}
              className="mt-1 size-4 shrink-0 accent-blue-secondary"
            />
            <div className={cn("flex min-w-0 flex-col", list.loose ? "gap-4" : "gap-2")}>{blocks}</div>
          </>
        )}
      </li>
    )
  })
  const className = cn(
    "flex flex-col pl-6 marker:text-slate-600 dark:marker:text-slate-300",
    list.loose ? "gap-4" : "gap-2"
  )
  return list.start === null ? (
    <ul className={cn("list-disc", className)}>{items}</ul>
  ) : (
    <ol start={list.start} className={cn("list-decimal", className)}>
      {items}
    </ol>
  )
}

/** What can be wider than the column scrolls on its own, also from the keyboard: the page never does */
function Scroller({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section
      aria-label={label}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: Safari can't scroll it from the keyboard otherwise
      tabIndex={0}
      className="scrollbar-glass overflow-x-auto rounded-lg border border-white/50 bg-background-blur outline-none focus-visible:ring-2 focus-visible:ring-blue-secondary dark:border-white/10"
    >
      {children}
    </section>
  )
}

function Code({ value }: { value: string }) {
  const t = useTranslations("blog.body")
  return (
    <Scroller label={t("code")}>
      <pre className="wrap-normal w-max min-w-full p-4 text-sm/6">
        <code className="font-mono">{value}</code>
      </pre>
    </Scroller>
  )
}

function Table({ table }: { table: Extract<ArticleBlock, { type: "table" }> }) {
  const t = useTranslations("blog.body")
  const cell = (column: number) => cn("max-w-80 px-4 py-3 align-top", ALIGN[table.align[column] ?? "left"])
  return (
    <Scroller label={t("table")}>
      <table className="typo-body-medium wrap-break-word w-full border-collapse">
        <thead className="border-slate-400/40 border-b">
          <tr>
            {table.head.map((nodes, column) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: as above
              <th key={column} scope="col" className={cn(cell(column), "font-semibold")}>
                <Inlines nodes={nodes} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-400/25">
          {table.rows.map((row, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: as above
            <tr key={index}>
              {row.map((nodes, column) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: as above
                <td key={column} className={cell(column)}>
                  <Inlines nodes={nodes} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Scroller>
  )
}

function Figure({ figure }: { figure: Extract<ArticleBlock, { type: "figure" }> }) {
  const { image, alt, caption, link } = figure
  const picture = (
    <Image
      src={image}
      alt={alt}
      sizes={ARTICLE_IMAGE_SIZES}
      // As wide as the column, never more than the image itself; a tall one stops at about a screen
      style={{ maxWidth: `min(100%, ${((40 * image.width) / image.height).toFixed(2)}rem)` }}
      className="h-auto rounded-lg"
    />
  )
  return (
    <figure className="flex flex-col items-center gap-3">
      {link ? (
        <ArticleLink
          {...link}
          className="flex w-full justify-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-blue-secondary"
        >
          {picture}
        </ArticleLink>
      ) : (
        picture
      )}
      {caption && (
        <figcaption className="typo-body-medium text-center text-slate-600 dark:text-slate-300">{caption}</figcaption>
      )}
    </figure>
  )
}

function Inline({ node }: { node: ArticleInline }) {
  const t = useTranslations("blog.body")
  switch (node.type) {
    case "text":
      return node.value
    case "strong":
      return (
        <strong className="font-semibold">
          <Inlines nodes={node.children} />
        </strong>
      )
    case "emphasis":
      return (
        <em>
          <Inlines nodes={node.children} />
        </em>
      )
    case "delete":
      return (
        <del>
          <Inlines nodes={node.children} />
        </del>
      )
    case "code":
      return (
        <code className="rounded-sm bg-slate-400/20 box-decoration-clone px-1.5 py-0.5 font-mono text-[0.875em]">
          {node.value}
        </code>
      )
    case "break":
      return <br />
    case "link":
      return (
        <ArticleLink kind={node.kind} href={node.href} className={ARTICLE_LINK}>
          <Inlines nodes={node.children} />
        </ArticleLink>
      )
    case "image":
      return (
        <Image
          src={node.image}
          alt={node.alt}
          sizes={ARTICLE_IMAGE_SIZES}
          className="inline-block h-auto max-h-60 w-auto max-w-full rounded-sm"
        />
      )
    case "noteReference":
      return (
        <sup id={referenceId(node.number, node.reference)} className="scroll-mt-28 px-0.5 text-[0.75em] leading-none">
          <a href={`#fn:${node.number}`} aria-label={t("note", { number: node.number })} className={ARTICLE_LINK}>
            {node.number}
          </a>
        </sup>
      )
  }
}
