import { useId } from "react"
import { FiDownload, FiEye, FiFile } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { CardHoverBackground } from "@/components/card-icon/hover-background"
import { Glass } from "@/components/glass"
import { Link } from "@/components/link"
import type { DocumentCategory } from "./types"
import {
  getCategoryAnchor,
  getCategoryHeadingId,
  getDocumentFileHref,
  getDocumentFileName,
  getDocumentViewerHref,
} from "./utils"

export function DocumentCategoryCard({ category }: { category: DocumentCategory }) {
  const anchor = getCategoryAnchor(category.id)
  const headingId = getCategoryHeadingId(category.id)
  return (
    <section id={anchor} aria-labelledby={headingId} className="scroll-mt-36">
      <Glass className="grid min-w-0 gap-6 hyphens-auto break-words rounded-rectangles border-white/50 bg-background-blur p-5 sm:gap-8 sm:p-8 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-12 lg:p-10">
        <div className="flex min-w-0 flex-col gap-3">
          <h2 id={headingId} className="typo-headline-medium sm:typo-display-small text-text-primary">
            {category.title}
          </h2>
          {/* Like the documents' descriptions, it is left out when admin leaves it empty */}
          {category.description.trim() && (
            <p className="typo-body-large max-w-65 text-text-secondary">{category.description}</p>
          )}
        </div>
        <ul className="flex min-w-0 flex-col gap-3">
          {category.documents.map((document) => (
            <li key={document.slug}>
              <DocumentRow document={document} />
            </li>
          ))}
        </ul>
      </Glass>
    </section>
  )
}

/**
 * A white button: the whole row opens the document in the viewer, the download icon on its right is the one other
 * action. The viewer's link is a layer over the row, named by the title, rather than wrapping it, so the download link
 * isn't nested in it; the download sits above that layer.
 */
function DocumentRow({ document }: { document: DocumentCategory["documents"][number] }) {
  const t = useTranslations("documenti")
  const titleId = useId()
  return (
    <div className="group/row relative isolate flex items-center gap-3 overflow-hidden rounded-3xl border border-white bg-white/70 py-3 pr-3 pl-4 transition-[scale] duration-150 ease-out has-[[data-row-link]:active]:scale-[0.99] has-[[data-row-link]:focus-visible]:ring-2 has-[[data-row-link]:focus-visible]:ring-blue-secondary sm:gap-5 sm:py-4 sm:pr-4 sm:pl-5">
      {/* The shapes of the site's clickable cards, while the row's own link (the viewer) is hovered or focused: not while
          the download is, which only lights up its own button */}
      <CardHoverBackground className="group-has-[[data-row-link]:focus-visible]/row:opacity-100 group-has-[[data-row-link]:hover]/row:opacity-100" />
      <FiFile aria-hidden="true" className="relative z-10 size-6 shrink-0 text-blue-secondary" />
      {/* Title and, when admin wrote one, the description: never the version or the upload date */}
      <div className="relative z-10 min-w-0 flex-1">
        <p id={titleId} className="typo-body-large text-text-primary">
          {document.title}
        </p>
        {document.description?.trim() && <p className="typo-body-medium text-text-secondary">{document.description}</p>}
      </div>
      {/* As in Figma: the eye and the download, plain dark icons. Each becomes a round button on hover, with the light
          blue glow of the glass buttons (as on the site before): the eye, the row's own action (the viewer), while the row is hovered or focused, not while the
          download is */}
      <span
        aria-hidden="true"
        className="group-has-[[data-row-link]:focus-visible]/row:glass-glow group-has-[[data-row-link]:hover]/row:glass-glow relative z-10 grid size-10 shrink-0 place-items-center rounded-full text-text-primary transition-colors"
      >
        <FiEye className="size-6" />
      </span>
      <Link
        href={getDocumentViewerHref(document)}
        // The viewer opens over the list, which stays where it was scrolled
        resetScroll={false}
        aria-labelledby={titleId}
        data-row-link
        className="absolute inset-0 z-10 rounded-3xl outline-none"
      />
      <a
        href={getDocumentFileHref(document)}
        download={getDocumentFileName(document)}
        aria-label={t("download", { title: document.title })}
        className="press-feedback hover:glass-glow relative z-20 grid size-10 shrink-0 place-items-center rounded-full text-text-primary outline-none transition-colors focus-visible:ring-2 focus-visible:ring-blue-secondary"
      >
        <FiDownload aria-hidden="true" className="size-6" />
      </a>
    </div>
  )
}
