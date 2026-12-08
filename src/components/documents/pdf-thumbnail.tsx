import { memo, useEffect, useRef, useState } from "react"
import type { DocumentProps } from "react-pdf"
import { Page } from "react-pdf"
import { useTranslations } from "use-intl"
import { cn } from "@/lib/utils"

type PDFDocumentProxy = Parameters<NonNullable<DocumentProps["onLoadSuccess"]>>[0]

/** Memoized: the current page changes while scrolling, and only the two thumbnails it moves between are rendered again */
export const PdfThumbnail = memo(function PdfThumbnail({
  pdf,
  number,
  selected,
  aspect,
  onSelect,
}: {
  pdf: PDFDocumentProxy
  number: number
  selected: boolean
  /** Width over height of the document's first page: the box keeps its shape before the page is drawn */
  aspect: number
  onSelect: (page: number) => void
}) {
  const t = useTranslations("documenti.viewer.pages")
  const ref = useRef<HTMLButtonElement>(null)
  const frame = useRef<HTMLSpanElement>(null)
  const [visible, setVisible] = useState(false)
  // As wide as the column of thumbnails, whatever its width: the page is drawn to fill its frame
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const element = frame.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.floor(entry.contentRect.width))
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => setVisible(!!entry?.isIntersecting), {
      root: element.closest<HTMLElement>("[data-thumbnails]"),
      rootMargin: "160px",
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!selected || !ref.current) return
    const element = ref.current
    const parent = element.closest<HTMLElement>("[data-thumbnails]")
    if (!parent) return
    const top = element.offsetTop - parent.offsetTop
    if (top < parent.scrollTop || top + element.offsetHeight > parent.scrollTop + parent.clientHeight)
      parent.scrollTop = Math.max(0, top - 64)
  }, [selected])
  return (
    <button
      ref={ref}
      type="button"
      aria-label={t("goTo", { page: number })}
      aria-current={selected ? "page" : undefined}
      onClick={() => onSelect(number)}
      className="relative block w-full shrink-0 rounded-[var(--pdf-thumbnail-radius)] focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <span
        ref={frame}
        style={{ aspectRatio: aspect }}
        className={cn(
          "block w-full overflow-hidden rounded-[var(--pdf-thumbnail-radius)] border-2 bg-white shadow-sm",
          selected ? "border-text-secondary" : "border-transparent"
        )}
      >
        {visible && width > 0 && (
          <Page
            pdf={pdf}
            suspense={false}
            pageNumber={number}
            width={width}
            // Sharp on high-density screens, without the cost of drawing small previews at full resolution
            devicePixelRatio={Math.min(window.devicePixelRatio || 1, 2)}
            renderAnnotationLayer={false}
            renderTextLayer={false}
            loading=""
            error={<span className="text-slate-900 text-sm">{t("thumbnailError")}</span>}
          />
        )}
      </span>
      {/* Over the page's corner rather than under it: the thumbnails sit closer together. Over a white page in either
          theme, so its colours don't follow the theme. Not blurred: one blur per thumbnail, drawn again on every frame
          the pages scroll, slowed the scroll */}
      <span
        aria-hidden="true"
        className={cn(
          "typo-label-small absolute right-1.5 bottom-1.5 flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-white tabular-nums shadow-sm",
          selected ? "bg-slate-700" : "bg-slate-900/55"
        )}
      >
        {number}
      </span>
    </button>
  )
})
