import { memo, useState } from "react"
import { Page } from "react-pdf"
import { useTranslations } from "use-intl"
import { cn } from "@/lib/utils"
import { getPdfPixelRatio } from "./utils"

type Size = { width: number; height: number }

/**
 * One page of the document in its slot of the scrolling stack. The slot keeps the page's size whether or not the page
 * is drawn, so the stack never moves under the reader. Memoized: scrolling changes the current page many times a second,
 * and only the pages whose own props changed are rendered again.
 */
export const PdfPage = memo(function PdfPage({
  number,
  width,
  height,
  measured,
  drawn,
  settled,
  align,
  minHeight,
  shift,
  renderText,
  onMeasure,
  onRenderState,
}: {
  number: number
  width: number
  height: number
  /** The page's own size is known: until then it is only loaded to read it, at the estimated size */
  measured: boolean
  /** Near enough to the viewport to be drawn */
  drawn: boolean
  /** The scroll has stopped */
  settled: boolean
  align: "center" | "start" | "end"
  minHeight?: number
  /** How far right of the middle the page is drawn: moved, not laid out again */
  shift: number
  /** Marks the search's matches in the text; absent when nothing is searched */
  renderText?: (item: { str: string; pageNumber: number; itemIndex: number }) => string
  onMeasure: (number: number, size: Size) => void
  onRenderState: (number: number, failed: boolean) => void
}) {
  const t = useTranslations("documenti")
  // The selectable text and the links cost more than the drawing itself, on the same thread that scrolls: they are added
  // once the scroll stops, then stay for as long as the page does
  const [layers, setLayers] = useState(false)
  if (drawn && measured && settled && !layers) setLayers(true)
  if (!drawn && layers) setLayers(false)
  // The width of the last complete drawing. When the page changes size it stays underneath, stretched, until the drawing
  // at the new size is done: the page never goes blank while it resizes
  const [shown, setShown] = useState<number | null>(null)
  if (!drawn && shown !== null) setShown(null)
  const previous = drawn && measured && shown !== null && shown !== width ? shown : null
  return (
    <div
      data-page-number={number}
      className={cn("flex", align === "center" ? "justify-center" : align === "end" ? "justify-end" : "justify-start")}
      style={{ minHeight }}
    >
      {/* Its size is set, so what is drawn inside never lays out or repaints anything outside it */}
      <div
        className="relative h-fit overflow-hidden rounded-[calc(var(--pdf-control-radius)-8px)] bg-white shadow-sm contain-strict"
        style={{ width, height, left: shift || undefined }}
      >
        {previous !== null && (
          <Page
            key={previous}
            pageNumber={number}
            width={previous}
            className="pdf-page-fill"
            renderTextLayer={false}
            renderAnnotationLayer={false}
            devicePixelRatio={getPdfPixelRatio(previous, (previous * height) / width, window.devicePixelRatio || 1)}
            loading=""
          />
        )}
        {drawn && (
          <Page
            key={width}
            pageNumber={number}
            width={width}
            className="pdf-page-fill"
            renderMode={measured ? "canvas" : "none"}
            renderTextLayer={layers}
            renderAnnotationLayer={layers}
            devicePixelRatio={getPdfPixelRatio(width, height, window.devicePixelRatio || 1)}
            onLoadSuccess={(loaded) => {
              if (measured) return
              const { width, height } = loaded.getViewport({ scale: 1 })
              onMeasure(number, { width, height })
            }}
            onRenderError={() => onRenderState(number, true)}
            onRenderSuccess={() => {
              setShown(width)
              onRenderState(number, false)
            }}
            customTextRenderer={renderText}
            loading={previous === null && <output className="typo-body-large p-4">{t("viewer.loadingPage")}</output>}
            error={
              <p role="alert" className="typo-body-large p-4">
                {t("viewer.pageError")}
              </p>
            }
          />
        )}
      </div>
    </div>
  )
})
