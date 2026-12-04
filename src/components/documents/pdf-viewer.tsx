import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import {
  FiArrowLeft,
  FiChevronLeft,
  FiChevronRight,
  FiDownload,
  FiFile,
  FiMaximize,
  FiSearch,
  FiSidebar,
  FiSliders,
  FiZoomIn,
  FiZoomOut,
} from "react-icons/fi"
import type { DocumentProps } from "react-pdf"
import { Document, Page, pdfjs } from "react-pdf"
import { useTranslations } from "use-intl"
import { Link } from "@/components/link"
import "react-pdf/dist/Page/AnnotationLayer.css"
import "react-pdf/dist/Page/TextLayer.css"
import { Glass } from "@/components/glass"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { highlightPdfText } from "./pdf-search"
import { PdfThumbnail } from "./pdf-thumbnail"
import type { DocumentItem } from "./types"
import { getDocumentFileHref, getDocumentFileName, getPdfPixelRatio } from "./utils"

pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs"
const pdfOptions = { cMapUrl: "/pdfjs/cmaps/", standardFontDataUrl: "/pdfjs/standard_fonts/", wasmUrl: "/pdfjs/wasm/" }
type PDFDocumentProxy = Parameters<NonNullable<DocumentProps["onLoadSuccess"]>>[0]
type Fit = "actual" | "width" | "height"
type Size = { width: number; height: number }
const estimatedPageSize = { width: 595, height: 842 }

function getPageWidth(pageSize: Size, viewportSize: Size, fit: Fit, zoom: number) {
  const width = Math.max(1, viewportSize.width - 32)
  const height = Math.max(1, viewportSize.height - 48)
  const baseWidth =
    fit === "actual"
      ? pageSize.width
      : fit === "height"
        ? Math.min(width, (height * pageSize.width) / pageSize.height)
        : width
  return Math.max(1, baseWidth * zoom)
}

function getPageAtOffset(pages: HTMLCollection, offset: number) {
  // The slot heights are available even when their PDF canvases are unmounted.
  let first = 0
  let last = pages.length - 1
  while (first < last) {
    const middle = Math.ceil((first + last) / 2)
    const slot = pages[middle]
    if (slot instanceof HTMLElement && slot.offsetTop <= offset) first = middle
    else last = middle - 1
  }
  return first
}

export default function PdfViewer({ document }: { document: DocumentItem }) {
  const t = useTranslations("documenti")
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null)
  const [zoom, setZoom] = useState(1)
  const [fit, setFit] = useState<Fit>("width")
  const [page, setPage] = useState(1)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [pageSizes, setPageSizes] = useState(() => new Map<number, Size>())
  const [nearbyPages, setNearbyPages] = useState(() => new Set<number>())
  const [failed, setFailed] = useState(false)
  const [renderErrors, setRenderErrors] = useState(() => new Set<number>())
  const [sidebar, setSidebar] = useState(false)
  const [desktopSidebar, setDesktopSidebar] = useState(false)
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)")
    const sync = () => setDesktopSidebar(desktop.matches)
    sync()
    desktop.addEventListener("change", sync)
    return () => desktop.removeEventListener("change", sync)
  }, [])
  const [fitOpen, setFitOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [searched, setSearched] = useState("")
  const [matches, setMatches] = useState<number[]>([])
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState(false)
  const searchRun = useRef(0)
  const fitToggle = useRef<HTMLButtonElement>(null)
  const viewport = useRef<HTMLElement>(null)
  const pageStack = useRef<HTMLDivElement>(null)
  const readingAnchor = useRef<{ slot: HTMLElement; fraction: number } | null>(null)
  const fileHref = getDocumentFileHref(document)
  const pageCount = pdf?.numPages ?? 0
  const ready = pageCount > 0 && !failed
  const pageSize = pageSizes.get(page)
  const scale = pageSize ? getPageWidth(pageSize, size, fit, zoom) / pageSize.width : 1
  const controlClass = "size-11 lg:size-14"
  const groupedControlClass = "rounded-none bg-transparent backdrop-blur-none hover:glass-glow focus-visible:ring-inset"

  const saveReadingPosition = useCallback(() => {
    const root = viewport.current
    const slots = pageStack.current?.children
    const first = slots?.[0]
    if (!root || !slots || !(first instanceof HTMLElement)) return
    const offset = root.scrollTop + first.offsetTop
    const slot = slots[getPageAtOffset(slots, offset)]
    if (slot instanceof HTMLElement)
      readingAnchor.current = { slot, fraction: Math.min(1, (offset - slot.offsetTop) / slot.offsetHeight) }
  }, [])

  useEffect(() => {
    const element = viewport.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return
      saveReadingPosition()
      const { width, height } = entry.contentRect
      setSize({ width, height })
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [saveReadingPosition])

  useEffect(() => {
    const stack = pageStack.current
    const root = viewport.current
    if (!pageCount || !stack || !root) return
    const observer = new IntersectionObserver(
      (entries) =>
        setNearbyPages((previous) => {
          const next = new Set(previous)
          for (const { target, isIntersecting } of entries) {
            const number = Number(target.getAttribute("data-page-number"))
            if (isIntersecting) next.add(number)
            else next.delete(number)
          }
          return next
        }),
      { root, rootMargin: "600px 0px" }
    )
    for (const slot of stack.children) observer.observe(slot)
    return () => observer.disconnect()
  }, [pageCount])

  // Restore the reading position after the page layout is committed.
  useLayoutEffect(() => {
    const anchor = readingAnchor.current
    const root = viewport.current
    if (!anchor || !root) return
    readingAnchor.current = null
    const topPadding = pageStack.current?.firstElementChild
    if (!(topPadding instanceof HTMLElement)) return
    root.scrollTop = anchor.slot.offsetTop + anchor.slot.offsetHeight * anchor.fraction - topPadding.offsetTop
  }, [fit, size, zoom])

  useEffect(
    () => () => {
      searchRun.current += 1
    },
    []
  )

  const goToPage = useCallback((next: number) => {
    const root = viewport.current
    const first = pageStack.current?.firstElementChild
    const target = pageStack.current?.children[next - 1]
    if (!root || !(first instanceof HTMLElement) || !(target instanceof HTMLElement)) return
    root.scrollTo({ top: target.offsetTop - first.offsetTop, behavior: "instant" })
    setPage(next)
  }, [])

  function syncPage() {
    const root = viewport.current
    const slots = pageStack.current?.children
    const first = slots?.[0]
    if (!root || !slots || !(first instanceof HTMLElement)) return
    setPage(getPageAtOffset(slots, root.scrollTop + first.offsetTop + 1) + 1)
  }

  function changeFit(next: Fit) {
    if (next === fit && zoom === 1) return
    saveReadingPosition()
    setFit(next)
    setZoom(1)
  }

  function changeZoom(next: number) {
    if (next === zoom) return
    saveReadingPosition()
    setZoom(next)
  }

  function reportRenderError(number: number, failed: boolean) {
    setRenderErrors((previous) => {
      if (previous.has(number) === failed) return previous
      const next = new Set(previous)
      if (failed) next.add(number)
      else next.delete(number)
      return next
    })
  }

  const renderText = useCallback(({ str }: { str: string }) => highlightPdfText(str, searched), [searched])

  function closeSearch() {
    searchRun.current += 1
    setSearchOpen(false)
    setQuery("")
    setSearched("")
    setMatches([])
    setSearching(false)
    setSearchError(false)
  }

  async function search() {
    if (!pdf) return
    const run = ++searchRun.current
    const term = query.trim()
    setSearched(term)
    setMatches([])
    setSearchError(false)
    setSearching(!!term)
    if (!term) return
    try {
      const found: number[] = []
      for (let number = 1; number <= pdf.numPages; number++) {
        const loaded = await pdf.getPage(number)
        if (run !== searchRun.current) return
        const content = await loaded.getTextContent()
        if (run !== searchRun.current) return
        const text = content.items.map((item) => ("str" in item ? item.str + (item.hasEOL ? "\n" : "") : "")).join("")
        if (text.toLocaleLowerCase().includes(term.toLocaleLowerCase())) found.push(number)
      }
      setMatches(found)
      if (found[0]) goToPage(found[0])
    } catch {
      if (run === searchRun.current) setSearchError(true)
    } finally {
      if (run === searchRun.current) setSearching(false)
    }
  }

  const matchIndex = matches.indexOf(page)
  function nextMatch(direction: number) {
    const index =
      matchIndex < 0
        ? direction > 0
          ? 0
          : matches.length - 1
        : (matchIndex + direction + matches.length) % matches.length
    if (matches[index]) goToPage(matches[index])
  }

  return (
    <Glass className="flex h-[calc(100svh-136px)] min-h-120 flex-col gap-5 overflow-hidden rounded-rectangles border-white/50 bg-background-blur px-2 py-4 sm:h-[calc(100svh-200px)] sm:gap-6 sm:p-6 lg:p-8 lg:pb-0">
      <div className="grid grid-cols-[44px_minmax(0,1fr)_44px] items-center gap-x-2 gap-y-5 sm:flex sm:flex-wrap sm:justify-between sm:gap-3 lg:gap-4">
        <div className="order-1 col-span-2 flex min-w-0 flex-1 items-center gap-2 sm:order-none lg:gap-4">
          <Button asChild variant="glass" size="icon-lg" className={controlClass}>
            <Link href="/documenti" aria-label={t("backToDocuments")}>
              <FiArrowLeft aria-hidden="true" className="size-6" />
            </Link>
          </Button>
          <h1
            title={document.title}
            className="typo-title-medium flex min-w-0 items-center gap-4 rounded-buttonsL bg-background-blur p-3 lg:p-4"
          >
            <FiFile aria-hidden="true" className="hidden size-6 shrink-0 sm:block" />
            <span className="truncate">{document.title}</span>
          </h1>
        </div>
        <div className="order-3 col-span-3 flex w-full items-center justify-between gap-1 sm:order-none sm:w-auto sm:justify-start sm:gap-2 lg:gap-4">
          <Button
            ref={fitToggle}
            variant="glass"
            size="icon-lg"
            className="size-11 sm:hidden"
            aria-label={t("viewer.fit.label")}
            aria-expanded={fitOpen}
            aria-controls="pdf-fit-options"
            onClick={() => {
              setFitOpen(!fitOpen)
              if (searchOpen) closeSearch()
            }}
          >
            <FiSliders aria-hidden="true" className="size-5" />
          </Button>
          <fieldset
            aria-label={t("viewer.fit.label")}
            disabled={!ready}
            className="hidden items-center overflow-hidden rounded-full bg-background-blur sm:flex"
          >
            <Button
              variant="glass"
              size="icon-lg"
              className={cn(controlClass, groupedControlClass, "aria-pressed:bg-white/40")}
              title={t("viewer.fit.actual")}
              aria-label={t("viewer.fit.actual")}
              aria-pressed={fit === "actual"}
              onClick={() => changeFit("actual")}
            >
              <span className="relative">
                <FiMaximize aria-hidden="true" className="size-6" />
                <span className="absolute inset-0 flex items-center justify-center text-[9px]">1:1</span>
              </span>
            </Button>
            <Button
              variant="glass"
              size="icon-lg"
              className={cn(controlClass, groupedControlClass, "aria-pressed:bg-white/40")}
              title={t("viewer.fit.width")}
              aria-label={t("viewer.fit.width")}
              aria-pressed={fit === "width"}
              onClick={() => changeFit("width")}
            >
              <img src="/icons/pdf/fit-width.svg" alt="" />
            </Button>
            <Button
              variant="glass"
              size="icon-lg"
              className={cn(controlClass, groupedControlClass, "aria-pressed:bg-white/40")}
              title={t("viewer.fit.height")}
              aria-label={t("viewer.fit.height")}
              aria-pressed={fit === "height"}
              onClick={() => changeFit("height")}
            >
              <img src="/icons/pdf/fit-height.svg" alt="" />
            </Button>
          </fieldset>
          <fieldset
            aria-label={t("viewer.zoom.label")}
            disabled={!ready}
            className="flex items-center overflow-hidden rounded-full bg-background-blur"
          >
            <Button
              variant="glass"
              size="icon-lg"
              className={cn(controlClass, groupedControlClass)}
              aria-label={t("viewer.zoom.in")}
              disabled={zoom >= 3}
              onClick={() => changeZoom(Math.min(3, zoom + 0.25))}
            >
              <FiZoomIn aria-hidden="true" className="size-6" />
            </Button>
            <Button
              variant="glass"
              className={cn("h-11 min-w-11 px-2 tabular-nums lg:h-14 lg:min-w-14", groupedControlClass)}
              aria-label={t("viewer.zoom.reset")}
              onClick={() => changeZoom(1)}
            >
              {Math.round(scale * 100)}%
            </Button>
            <Button
              variant="glass"
              size="icon-lg"
              className={cn(controlClass, groupedControlClass)}
              aria-label={t("viewer.zoom.out")}
              disabled={zoom <= 0.25}
              onClick={() => changeZoom(Math.max(0.25, zoom - 0.25))}
            >
              <FiZoomOut aria-hidden="true" className="size-6" />
            </Button>
          </fieldset>
          <Button
            variant="glass"
            size="icon-lg"
            className="size-11 lg:hidden"
            aria-label={t("viewer.pages.toggle")}
            aria-expanded={sidebar}
            aria-controls="pdf-pages"
            onClick={() => setSidebar(!sidebar)}
          >
            <FiSidebar aria-hidden="true" className="size-5" />
          </Button>
          <Button
            variant="glass"
            size="icon-lg"
            className="size-11 sm:hidden"
            aria-label={t("viewer.search.label")}
            aria-expanded={searchOpen}
            aria-controls="pdf-search-form"
            onClick={() => {
              setFitOpen(false)
              if (searchOpen) closeSearch()
              else setSearchOpen(true)
            }}
          >
            <FiSearch aria-hidden="true" className="size-5" />
          </Button>
        </div>
        {fitOpen && (
          <fieldset
            id="pdf-fit-options"
            aria-label={t("viewer.fit.label")}
            disabled={!ready}
            className="order-4 col-span-3 grid grid-cols-3 gap-1 rounded-full bg-background-blur p-1 sm:hidden"
          >
            {(["actual", "width", "height"] as const).map((value) => (
              <Button
                key={value}
                variant="glass"
                className="h-11 px-2 aria-pressed:bg-blue-tertiary"
                aria-pressed={fit === value}
                onClick={() => {
                  changeFit(value)
                  setFitOpen(false)
                  fitToggle.current?.focus()
                }}
              >
                {t(`viewer.fit.short.${value}`)}
              </Button>
            ))}
          </fieldset>
        )}
        <form
          id="pdf-search-form"
          className={cn(
            "relative order-5 col-span-3 min-w-0 flex-1 items-center gap-1 rounded-buttonsL bg-background-blur sm:order-none sm:flex sm:min-w-40 lg:max-w-64",
            searchOpen ? "flex" : "hidden"
          )}
          onSubmit={(event) => {
            event.preventDefault()
            void search()
          }}
        >
          <FiSearch aria-hidden="true" className="pointer-events-none absolute left-4 size-5" />
          <input
            aria-label={t("viewer.search.label")}
            type="search"
            value={query}
            disabled={!ready}
            onChange={(event) => {
              setQuery(event.target.value)
              searchRun.current += 1
              setSearching(false)
              setSearched("")
              setMatches([])
              setSearchError(false)
            }}
            placeholder={t("viewer.search.label")}
            spellCheck={false}
            autoComplete="off"
            className="h-11 w-full min-w-0 rounded-buttonsL bg-transparent pr-3 pl-12 text-base outline-offset-2 focus-visible:outline-2 lg:h-14"
          />
        </form>
        <Button asChild variant="glass" size="icon-lg" className={cn(controlClass, "order-2 sm:order-none")}>
          <a
            href={fileHref}
            download={getDocumentFileName(document)}
            aria-label={t("download", { title: document.title })}
          >
            <FiDownload aria-hidden="true" className="size-6" />
          </a>
        </Button>
      </div>
      {searched && (
        <div className="typo-body-medium flex flex-wrap items-center gap-2" aria-live="polite">
          {searching
            ? t("viewer.search.searching")
            : searchError
              ? t("viewer.search.error")
              : matches.length
                ? t("viewer.search.results", {
                    current: matchIndex >= 0 ? matchIndex + 1 : "–",
                    total: matches.length,
                  })
                : t("viewer.search.none")}
          {!searching && matches.length > 0 && (
            <>
              <Button
                variant="glass"
                size="icon"
                aria-label={t("viewer.search.previous")}
                onClick={() => nextMatch(-1)}
              >
                <FiChevronLeft aria-hidden="true" />
              </Button>
              <Button variant="glass" size="icon" aria-label={t("viewer.search.next")} onClick={() => nextMatch(1)}>
                <FiChevronRight aria-hidden="true" />
              </Button>
            </>
          )}
        </div>
      )}
      <div className="flex min-h-0 flex-1 gap-4 lg:gap-12">
        <aside
          id="pdf-pages"
          aria-label={t("viewer.pages.label")}
          className={cn(
            "w-36 shrink-0 flex-col gap-6 overflow-auto rounded-t-rectangles bg-background-blur p-3 lg:flex lg:w-58 lg:p-6",
            sidebar ? "flex" : "hidden"
          )}
        >
          <div className="sticky top-0 z-10 flex flex-wrap items-center justify-center gap-1 rounded-rectangles bg-background-blur p-1 backdrop-blur-md">
            <span className="typo-body-medium">{t("viewer.pages.title")}</span>
            <Button
              variant="glass"
              size="icon-sm"
              aria-label={t("viewer.pages.previous")}
              disabled={!ready || page <= 1}
              onClick={() => goToPage(page - 1)}
            >
              <FiChevronLeft aria-hidden="true" />
            </Button>
            <output className="typo-body-medium tabular-nums">
              {t("viewer.pages.count", { page, total: pageCount || "–" })}
            </output>
            <Button
              variant="glass"
              size="icon-sm"
              aria-label={t("viewer.pages.next")}
              disabled={!ready || page >= pageCount}
              onClick={() => goToPage(page + 1)}
            >
              <FiChevronRight aria-hidden="true" />
            </Button>
          </div>
          {pdf &&
            (sidebar || desktopSidebar) &&
            Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
              <PdfThumbnail key={number} pdf={pdf} number={number} selected={page === number} onSelect={goToPage} />
            ))}
        </aside>
        <section
          ref={viewport}
          onScroll={syncPage}
          className="min-h-0 min-w-0 flex-1 overflow-auto rounded-t-rectangles bg-background-blur"
          aria-label={t("viewer.preview")}
          // biome-ignore lint/a11y/noNoninteractiveTabindex: The PDF viewport must support keyboard scrolling.
          tabIndex={0}
        >
          {size.width > 0 && (
            <Document
              inputRef={pageStack}
              file={fileHref}
              options={pdfOptions}
              suspense={false}
              onLoadSuccess={(loaded) => {
                setPdf(loaded)
                setFailed(false)
              }}
              onLoadError={() => setFailed(true)}
              externalLinkTarget="_blank"
              externalLinkRel="noopener noreferrer"
              onItemClick={({ pageNumber }) => goToPage(pageNumber)}
              loading={<output className="typo-body-large p-4">{t("viewer.loadingDocument")}</output>}
              error={
                <p role="alert" className="typo-body-large p-4">
                  {t("viewer.documentError")}
                </p>
              }
              className="relative flex w-max min-w-full flex-col gap-4 p-4 lg:pt-6"
            >
              {Array.from({ length: pageCount }, (_, index) => {
                const number = index + 1
                const measured = pageSizes.get(number)
                const dimensions = measured ?? estimatedPageSize
                const width = getPageWidth(dimensions, size, fit, zoom)
                const height = (width * dimensions.height) / dimensions.width
                return (
                  <div
                    key={number}
                    data-page-number={number}
                    className="flex justify-center"
                    // Give the last page enough space to reach the same scroll position as the other pages.
                    style={{ minHeight: number === pageCount ? size.height - 32 : undefined }}
                  >
                    <div className="bg-white shadow-sm" style={{ width, height }}>
                      {nearbyPages.has(number) && (
                        <Page
                          pageNumber={number}
                          width={width}
                          renderMode={measured ? "canvas" : "none"}
                          renderTextLayer={!!measured}
                          renderAnnotationLayer={!!measured}
                          devicePixelRatio={getPdfPixelRatio(width, height, window.devicePixelRatio || 1)}
                          onLoadSuccess={(loaded) => {
                            if (measured) return
                            const { width, height } = loaded.getViewport({ scale: 1 })
                            setPageSizes((previous) => new Map(previous).set(number, { width, height }))
                          }}
                          onRenderError={() => reportRenderError(number, true)}
                          onRenderSuccess={() => reportRenderError(number, false)}
                          customTextRenderer={renderText}
                          loading={<output className="typo-body-large p-4">{t("viewer.loadingPage")}</output>}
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
              })}
            </Document>
          )}
        </section>
      </div>
      {renderErrors.has(page) && (
        <p role="alert" className="typo-body-medium text-center">
          {t("viewer.zoom.error")}
        </p>
      )}
      <div className="flex items-center justify-center gap-3 lg:hidden">
        <Button
          variant="glass"
          size="icon"
          aria-label={t("viewer.pages.previous")}
          disabled={!ready || page <= 1}
          onClick={() => goToPage(page - 1)}
        >
          <FiChevronLeft aria-hidden="true" />
        </Button>
        <output className="typo-body-medium">{t("viewer.pages.countLong", { page, total: pageCount || "–" })}</output>
        <Button
          variant="glass"
          size="icon"
          aria-label={t("viewer.pages.next")}
          disabled={!ready || page >= pageCount}
          onClick={() => goToPage(page + 1)}
        >
          <FiChevronRight aria-hidden="true" />
        </Button>
      </div>
    </Glass>
  )
}
