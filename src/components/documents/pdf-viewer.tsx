import { Dialog as DialogPrimitive } from "radix-ui"
import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from "react"
import {
  FiBookOpen,
  FiChevronLeft,
  FiChevronRight,
  FiDownload,
  FiFile,
  FiMaximize,
  FiSearch,
  FiSidebar,
  FiSliders,
  FiX,
  FiZoomIn,
  FiZoomOut,
} from "react-icons/fi"
import type { DocumentProps } from "react-pdf"
import { Document, pdfjs } from "react-pdf"
import { useTranslations } from "use-intl"
import "react-pdf/dist/Page/AnnotationLayer.css"
import "react-pdf/dist/Page/TextLayer.css"
import { Button } from "@/components/ui/button"
import { Tooltip } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { EASE_MOVE, MOVE_MS } from "@/utils/motion"
import { PdfPage } from "./pdf-page"
import { findPdfMatches, highlightPdfText, type PdfMatchSegment } from "./pdf-search"
import { PdfThumbnail } from "./pdf-thumbnail"
import type { DocumentItem } from "./types"
import { fitsTwoPages, getDocumentFileHref, getDocumentFileName, prefersSideTools } from "./utils"

pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs"
const pdfOptions = { cMapUrl: "/pdfjs/cmaps/", standardFontDataUrl: "/pdfjs/standard_fonts/", wasmUrl: "/pdfjs/wasm/" }
type PDFDocumentProxy = Parameters<NonNullable<DocumentProps["onLoadSuccess"]>>[0]
type Fit = "actual" | "width" | "height"
type Size = { width: number; height: number }
/** Until a page is read, it is taken to be A4 portrait */
const estimatedPageSize = { width: 595, height: 842 }
/**
 * The thumbnails drawer's motion, shared by everything that moves with it (the drawer, the title pill, the pages
 * stretching), both ways: moving together, they read as one change. The classes below spell out the same values
 */
const DRAWER_MOTION = { duration: MOVE_MS, easing: EASE_MOVE }
const drawerMotionClass = "duration-(--motion-move) ease-(--ease-ui-move)"

/** The title pill's widest when the margin beside the page is narrower: enough for a short title to show whole */
const TITLE_MIN_WIDTH = 320
/** The margin around the pages, `p-2` on the stack of pages */
const PAGE_MARGIN = 8

/** The gap between pages, `gap-2` on the stack of pages */
const PAGE_GAP = 8

/** From the left of the pages' area to the right of the open thumbnails drawer, and the gap after it: `left-2 w-56` */
const DRAWER_EDGE = 8 + 224 + 8

/** With Ctrl or Cmd: zoom in, out, or back to the fit. The shifted keys too, which some layouts need for + */
/** How long the typing pauses before the search runs */
const SEARCH_DELAY = 250

/** What React-PDF hands the text renderer for each piece of a page's text */
type PdfTextRenderItem = { str: string; pageNumber: number; itemIndex: number }

const ZOOM_KEYS: Record<string, number | undefined> = { "+": 1, "=": 1, "-": -1, _: -1, "0": 0 }

/** `reserved`: width on the left the fit modes leave free, for the thumbnails drawer */
function getPageWidth(pageSize: Size, viewportSize: Size, fit: Fit, zoom: number, columns: number, reserved = 0) {
  const width = Math.max(1, (viewportSize.width - reserved - 2 * PAGE_MARGIN - (columns - 1) * PAGE_GAP) / columns)
  const height = Math.max(1, viewportSize.height - 2 * PAGE_MARGIN)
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

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const media = window.matchMedia(query)
    const sync = () => setMatches(media.matches)
    sync()
    media.addEventListener("change", sync)
    return () => media.removeEventListener("change", sync)
  }, [query])
  return matches
}

export default function PdfViewer({ document }: { document: DocumentItem }) {
  const t = useTranslations("documenti")
  const tActions = useTranslations("common.actions")
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null)
  const [zoom, setZoom] = useState(1)
  // A screen wider than tall shows the whole page; a phone, its width
  const [fit, setFit] = useState<Fit>(() => (window.matchMedia("(min-aspect-ratio: 1/1)").matches ? "height" : "width"))
  const [page, setPage] = useState(1)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [pageSizes, setPageSizes] = useState(() => new Map<number, Size>())
  const [nearbyPages, setNearbyPages] = useState(() => new Set<number>())
  const [failed, setFailed] = useState(false)
  const [renderErrors, setRenderErrors] = useState(() => new Set<number>())
  const desktopSidebar = useMediaQuery("(min-width: 64rem)")
  // The thumbnails show from lg unless hidden; on smaller screens, when asked for
  const [sidebarChosen, setSidebarChosen] = useState<boolean | null>(null)
  const sidebar = sidebarChosen ?? desktopSidebar
  const root = useRef<HTMLDivElement>(null)
  const [space, setSpace] = useState({ width: 0, height: 0 })
  // The first page's: the tools don't move while leafing through a document that mixes orientations
  const firstPage = pageSizes.get(1) ?? estimatedPageSize
  // Beside the thumbnails (from lg), the tools go in a column right of the page when that shows it bigger than a row
  const sideTools = desktopSidebar && space.width > 0 && prefersSideTools(space, firstPage)
  // Two pages side by side, from the column of tools, where each still shows nearly as big as a page alone
  const [twoPagesChosen, setTwoPagesChosen] = useState(false)
  const twoPagesAvailable = sideTools && fitsTwoPages(space, firstPage)
  const twoPages = twoPagesChosen && twoPagesAvailable
  const [fitOpen, setFitOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [searched, setSearched] = useState("")
  /** The page of each match, one entry per match: a page with three matches is listed three times */
  const [matches, setMatches] = useState<number[]>([])
  /** The match last moved to with the arrows */
  const [chosenMatch, setChosenMatch] = useState(0)
  /** Where each match is in the text layers: by page, then by piece of text */
  const [matchSegments, setMatchSegments] = useState(() => new Map<number, Map<number, PdfMatchSegment[]>>())
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState(false)
  const searchRun = useRef(0)
  const fitToggle = useRef<HTMLButtonElement>(null)
  const searchToggle = useRef<HTMLButtonElement>(null)
  const searchInput = useRef<HTMLInputElement>(null)
  /** The search was opened from the keyboard: type straight away, on every layout */
  const focusSearchOnOpen = useRef(false)
  const viewport = useRef<HTMLElement>(null)
  const pageStack = useRef<HTMLDivElement>(null)
  const readingAnchor = useRef<{ slot: HTMLElement; fraction: number } | null>(null)
  /** Where the page being read was drawn before the thumbnails drawer opened or closed: the pages resize from there */
  const resizeFrom = useRef<DOMRect | null>(null)
  const fileHref = getDocumentFileHref(document)
  const pageCount = pdf?.numPages ?? 0
  const ready = pageCount > 0 && !failed
  const pageSize = pageSizes.get(page)
  const columns = twoPages ? 2 : 1
  // For the scroll handler, which outlives a render
  const columnsRef = useRef(columns)
  const pageRef = useRef(page)
  // Copied after the render rather than during it: the React Compiler skips a component that writes a ref while rendering
  useLayoutEffect(() => {
    columnsRef.current = columns
    pageRef.current = page
  }, [columns, page])
  // With the tools in a column the pages are centred on the whole dialog, not on the area left of the tools; with the
  // thumbnails open they are fitted beside them, and moved only as far as needed to stay clear of them
  const reserved = sideTools && sidebar ? DRAWER_EDGE - PAGE_MARGIN : 0
  const center = sideTools ? space.width / 2 : size.width / 2
  /** How far right of the area's middle a row of pages `rowWidth` wide is drawn */
  const getShift = (rowWidth: number) => {
    const left = PAGE_MARGIN + reserved
    const right = size.width - PAGE_MARGIN
    // Zoomed wider than the free space: it scrolls, from the area's edges
    if (!sideTools || rowWidth > right - left) return 0
    const start = Math.min(Math.max(center - rowWidth / 2, left), right - rowWidth)
    return start + rowWidth / 2 - size.width / 2
  }
  const getRowWidth = (pageWidth: number) => columns * pageWidth + (columns - 1) * PAGE_GAP
  const scale = pageSize ? getPageWidth(pageSize, size, fit, zoom, columns, reserved) / pageSize.width : 1
  // The title pill fills the margin left of the pages, so a long title shows whole where there is room for it
  const shownRow = getRowWidth(getPageWidth(pageSize ?? firstPage, size, fit, zoom, columns, reserved))
  const pagesLeft = (size.width - shownRow) / 2 + getShift(shownRow)
  const titleWidth = Math.min(size.width - 16, Math.max(TITLE_MIN_WIDTH, pagesLeft - 16))
  const controlClass = "size-10 sm:size-9"
  const iconClass = "size-5 sm:size-4.5"
  const groupClass = "flex items-center overflow-hidden rounded-full bg-background-blur"
  const groupedControlClass = "rounded-none bg-transparent backdrop-blur-none hover:glass-glow focus-visible:ring-inset"
  // A toggle that is on gets a light blue circle with a dark icon, in both themes, and keeps it on hover. On its own
  // the whole button is the circle; inside a group the circle is drawn 4px in, so it does not touch the group's edge
  const pressedClass =
    "aria-pressed:rounded-full aria-pressed:bg-blue-tertiary aria-pressed:bg-none aria-pressed:text-text-accent-lightbg aria-pressed:hover:bg-blue-tertiary aria-pressed:hover:bg-none"
  const groupedPressedClass =
    "relative isolate aria-pressed:text-text-accent-lightbg aria-pressed:before:absolute aria-pressed:before:inset-1 aria-pressed:before:-z-10 aria-pressed:before:rounded-full aria-pressed:before:bg-blue-tertiary"
  const expandedClass =
    "aria-expanded:rounded-full aria-expanded:bg-blue-tertiary aria-expanded:bg-none aria-expanded:text-text-accent-lightbg aria-expanded:hover:bg-blue-tertiary aria-expanded:hover:bg-none"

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
          return next.size === previous.size && [...next].every((number) => previous.has(number)) ? previous : next
        }),
      // A screen and a half each way: the pages are drawn before they are reached, and still there on the way back
      { root, rootMargin: "150% 0px" }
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

    // The pages stretch from their old place to the new one, the way the drawer slides: the whole stack is moved and
    // scaled back to where it was, then let go. A transform, so nothing is laid out again while it plays
    const from = resizeFrom.current
    resizeFrom.current = null
    const stack = pageStack.current
    const box = anchor.slot.firstElementChild
    if (!from || !stack || !(box instanceof HTMLElement)) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const to = box.getBoundingClientRect()
    const scale = from.width / to.width
    const x = from.left - to.left
    const y = from.top - to.top
    if (Math.abs(scale - 1) < 0.005 && Math.abs(x) < 1 && Math.abs(y) < 1) return
    const origin = stack.getBoundingClientRect()
    const transformOrigin = `${to.left - origin.left}px ${to.top - origin.top}px`
    // Bigger than the area for a moment: no horizontal scrollbar for it
    root.style.overflowX = "hidden"
    stack
      .animate(
        [
          { transformOrigin, transform: `translate(${x}px, ${y}px) scale(${scale})` },
          { transformOrigin, transform: "none" },
        ],
        DRAWER_MOTION
      )
      .finished.catch(() => {})
      .finally(() => root.style.removeProperty("overflow-x"))
  }, [fit, size, zoom, twoPages, reserved])

  useEffect(() => {
    const element = root.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setSpace({ width: entry.contentRect.width, height: entry.contentRect.height })
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(
    () => () => {
      searchRun.current += 1
    },
    []
  )

  // With the tools in a column the search opens from a button, and from the keyboard on every layout: type straight away
  useEffect(() => {
    if (!searchOpen || !(sideTools || focusSearchOnOpen.current)) return
    focusSearchOnOpen.current = false
    searchInput.current?.focus()
  }, [sideTools, searchOpen])

  const goToPage = useCallback((next: number) => {
    const root = viewport.current
    const first = pageStack.current?.firstElementChild
    const target = pageStack.current?.children[next - 1]
    if (!root || !(first instanceof HTMLElement) || !(target instanceof HTMLElement)) return
    root.scrollTo({ top: target.offsetTop - first.offsetTop, behavior: "instant" })
    setPage(next)
  }, [])

  // Scroll events come faster than frames: the current page is read once a frame, and the scroll counts as stopped
  // a moment after the last one
  // Both are set only when they change: setting a state to the value it already has can still run the whole viewer
  // again, every page and thumbnail of it, before React finds nothing to update
  const [scrolling, setScrolling] = useState(false)
  const scrollingRef = useRef(false)
  const scrollFrame = useRef(0)
  const scrollEnd = useRef<ReturnType<typeof setTimeout>>(undefined)
  /** The last page with any part in view: `page` is only the one at the top */
  const [lastVisible, setLastVisible] = useState(1)
  const lastVisibleRef = useRef(1)
  const syncPage = useCallback(() => {
    scrollFrame.current = 0
    const root = viewport.current
    const slots = pageStack.current?.children
    const first = slots?.[0]
    if (!root || !slots || !(first instanceof HTMLElement)) return
    const index = getPageAtOffset(slots, root.scrollTop + first.offsetTop + 1)
    // The pages of a row share their top: the row counts as its left page
    const next = index - (index % columnsRef.current) + 1
    if (next !== pageRef.current) setPage(next)
    const bottom = getPageAtOffset(slots, root.scrollTop + first.offsetTop + root.clientHeight - 1)
    const last = Math.min(slots.length, bottom - (bottom % columnsRef.current) + columnsRef.current)
    if (last !== lastVisibleRef.current) {
      lastVisibleRef.current = last
      setLastVisible(last)
    }
  }, [])
  const onScroll = useCallback(() => {
    if (!scrollFrame.current) scrollFrame.current = requestAnimationFrame(syncPage)
    if (!scrollingRef.current) {
      scrollingRef.current = true
      setScrolling(true)
    }
    clearTimeout(scrollEnd.current)
    scrollEnd.current = setTimeout(() => {
      scrollingRef.current = false
      setScrolling(false)
    }, 150)
  }, [syncPage])
  useEffect(
    () => () => {
      cancelAnimationFrame(scrollFrame.current)
      clearTimeout(scrollEnd.current)
    },
    []
  )

  function toggleTwoPages() {
    saveReadingPosition()
    setTwoPagesChosen(!twoPages)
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

  function openSearch() {
    setFitOpen(false)
    const input = searchInput.current
    // Already on screen (open, or always shown in the top row from sm): just into it
    if (input?.checkVisibility()) {
      input.focus()
      input.select()
      return
    }
    focusSearchOnOpen.current = true
    setSearchOpen(true)
  }

  // While the viewer is open, Ctrl/Cmd with + - 0 zoom the document, not the whole page, and F searches it, not the
  // whole page. G steps to the next match (with Shift the previous one), or opens the search when there are none
  const onShortcutKey = useEffectEvent((event: KeyboardEvent) => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || !ready) return
    const key = event.key.toLowerCase()
    if (key === "f" || key === "g") {
      event.preventDefault()
      if (key === "g" && matches.length && !searching) nextMatch(event.shiftKey ? -1 : 1)
      else openSearch()
      return
    }
    const step = ZOOM_KEYS[event.key]
    if (step === undefined) return
    event.preventDefault()
    changeZoom(step === 0 ? 1 : Math.min(3, Math.max(0.25, zoom + step * 0.25)))
  })
  useEffect(() => {
    window.addEventListener("keydown", onShortcutKey)
    return () => window.removeEventListener("keydown", onShortcutKey)
  }, [])

  const reportRenderError = useCallback((number: number, failed: boolean) => {
    setRenderErrors((previous) => {
      if (previous.has(number) === failed) return previous
      const next = new Set(previous)
      if (failed) next.add(number)
      else next.delete(number)
      return next
    })
  }, [])

  const measurePage = useCallback((number: number, measured: Size) => {
    setPageSizes((previous) => (previous.has(number) ? previous : new Map(previous).set(number, measured)))
  }, [])

  // Only while searching: marking the matches writes every piece of text as HTML, far slower than plain text
  // The text is marked once a search is done; moving between its matches only changes which one the style below lights up
  const renderText = useMemo(
    () =>
      matchSegments.size
        ? ({ str, pageNumber, itemIndex }: PdfTextRenderItem) =>
            highlightPdfText(str, matchSegments.get(pageNumber)?.get(itemIndex))
        : undefined,
    [matchSegments]
  )

  function closeSearch() {
    searchRun.current += 1
    setSearchOpen(false)
    setQuery("")
    setSearched("")
    setMatches([])
    setMatchSegments(new Map())
    setSearching(false)
    setSearchError(false)
  }

  async function search(term: string) {
    if (!pdf) return
    const run = ++searchRun.current
    setSearched(term)
    setMatches([])
    setMatchSegments(new Map())
    setSearchError(false)
    setSearching(!!term)
    if (!term) return
    try {
      const found: number[] = []
      const segments = new Map<number, Map<number, PdfMatchSegment[]>>()
      for (let number = 1; number <= pdf.numPages; number++) {
        const loaded = await pdf.getPage(number)
        if (run !== searchRun.current) return
        const content = await loaded.getTextContent()
        if (run !== searchRun.current) return
        const items = content.items.map((item) => ("str" in item ? item : { str: "" }))
        const page = findPdfMatches(items, term, found.length)
        for (let count = page.count; count > 0; count--) found.push(number)
        if (page.count) segments.set(number, page.segments)
      }
      setMatches(found)
      setMatchSegments(segments)
      setChosenMatch(0)
      if (found[0]) goToPage(found[0])
    } catch {
      if (run === searchRun.current) setSearchError(true)
    }
    // Not in a `finally`: the React Compiler can't handle one, and left the whole viewer unmemoized, every page and
    // thumbnail built again on each render while scrolling. The returns above are only for a search already replaced
    if (run === searchRun.current) setSearching(false)
  }

  // The search follows the typing, once it pauses
  const searchTyped = useEffectEvent(() => {
    const term = query.trim()
    if (term !== searched) void search(term)
  })
  useEffect(() => {
    const timer = setTimeout(searchTyped, SEARCH_DELAY)
    return () => clearTimeout(timer)
  }, [query])

  // The match moved to, while any of its page is in view: centring it can leave the page above at the top. Scrolled
  // away from it, the first match in view
  const inView = (number: number) => number >= page && number <= Math.max(page, lastVisible)
  const chosenPage = matches[chosenMatch]
  const matchIndex = chosenPage && inView(chosenPage) ? chosenMatch : matches.findIndex(inView)
  function nextMatch(direction: number) {
    // With none in view, the next match after what is shown (with -1 the last one before it), wrapping around
    const after = matches.findIndex((number) => number > page)
    // In page order: the last before the page is the one just ahead of the first from it on
    const from = matches.findIndex((number) => number >= page)
    const before = (from < 0 ? matches.length : from) - 1
    const index =
      matchIndex >= 0
        ? (matchIndex + direction + matches.length) % matches.length
        : direction > 0
          ? after >= 0
            ? after
            : 0
          : before >= 0
            ? before
            : matches.length - 1
    const number = matches[index]
    if (!number) return
    setChosenMatch(index)
    // Within the page, to the match itself when its text is already there; otherwise to the top of its page
    const mark = viewport.current?.querySelector(`.textLayer mark[data-match="${index}"]`)
    if (mark) {
      mark.scrollIntoView({ block: "center", behavior: "instant" })
      setPage(number)
    } else if (number !== page) goToPage(number)
  }

  const fitButtons = (vertical: boolean) => (
    <fieldset
      aria-label={t("viewer.fit.label")}
      disabled={!ready}
      className={cn(groupClass, vertical ? "flex-col" : "hidden sm:flex")}
    >
      {(["actual", "width", "height"] as const).map((value) => (
        <Button
          key={value}
          variant="glass"
          size="icon"
          className={cn(controlClass, groupedControlClass, groupedPressedClass)}
          title={t(`viewer.fit.${value}`)}
          aria-label={t(`viewer.fit.${value}`)}
          aria-pressed={fit === value}
          onClick={() => changeFit(value)}
        >
          {value === "actual" ? (
            <span className="relative">
              <FiMaximize aria-hidden="true" className="size-5" />
              <span className="absolute inset-0 flex items-center justify-center text-[8px]">1:1</span>
            </span>
          ) : (
            <img
              src={`/icons/pdf/fit-${value}.svg`}
              alt=""
              className="size-5 dark:invert dark:in-aria-pressed:invert-0"
            />
          )}
        </Button>
      ))}
    </fieldset>
  )

  const zoomButtons = (vertical: boolean) => (
    <fieldset aria-label={t("viewer.zoom.label")} disabled={!ready} className={cn(groupClass, vertical && "flex-col")}>
      <Button
        variant="glass"
        size="icon"
        className={cn(controlClass, groupedControlClass)}
        aria-label={t("viewer.zoom.in")}
        disabled={zoom >= 3}
        onClick={() => changeZoom(Math.min(3, zoom + 0.25))}
      >
        <FiZoomIn aria-hidden="true" className={iconClass} />
      </Button>
      <Button
        variant="glass"
        className={cn(
          "typo-label-medium px-1 tabular-nums",
          vertical ? "size-9" : "h-10 min-w-11 sm:h-9",
          groupedControlClass
        )}
        aria-label={t("viewer.zoom.reset")}
        onClick={() => changeZoom(1)}
      >
        {Math.round(scale * 100)}%
      </Button>
      <Button
        variant="glass"
        size="icon"
        className={cn(controlClass, groupedControlClass)}
        aria-label={t("viewer.zoom.out")}
        disabled={zoom <= 0.25}
        onClick={() => changeZoom(Math.max(0.25, zoom - 0.25))}
      >
        <FiZoomOut aria-hidden="true" className={iconClass} />
      </Button>
    </fieldset>
  )

  const sidebarToggle = () => {
    // Opening the drawer can make the pages smaller, to fit beside it
    saveReadingPosition()
    const box = readingAnchor.current?.slot.firstElementChild
    resizeFrom.current = box instanceof HTMLElement ? box.getBoundingClientRect() : null
    setSidebarChosen(!sidebar)
  }

  const sidebarButton = (
    <Button
      variant="glass"
      size="icon"
      className={cn(controlClass, expandedClass)}
      title={t("viewer.pages.toggle")}
      aria-label={t("viewer.pages.toggle")}
      aria-expanded={sidebar}
      aria-controls="pdf-pages"
      onClick={sidebarToggle}
    >
      <FiSidebar aria-hidden="true" className={iconClass} />
    </Button>
  )

  const searchForm = (className: string) => (
    <form
      id="pdf-search-form"
      className={cn("relative min-w-0 items-center gap-1", className)}
      // Enter searches at once; again, on the same text, it moves to the next match (with Shift the previous one)
      onSubmit={(event) => {
        event.preventDefault()
        const term = query.trim()
        if (term && term === searched && !searching) nextMatch(1)
        else void search(term)
      }}
    >
      <FiSearch aria-hidden="true" className="pointer-events-none absolute left-3.5 size-4" />
      <input
        ref={searchInput}
        aria-label={t("viewer.search.label")}
        type="search"
        value={query}
        disabled={!ready}
        onChange={(event) => {
          setQuery(event.target.value)
        }}
        // Escape leaves the search, not the viewer (the dialog lets it through from this field)
        onKeyDown={(event) => {
          if (event.key === "Enter" && event.shiftKey && query.trim() === searched && !searching) {
            event.preventDefault()
            nextMatch(-1)
            return
          }
          if (event.key !== "Escape") return
          event.preventDefault()
          closeSearch()
          searchToggle.current?.focus()
        }}
        // Left with nothing typed, it closes. Not when the whole window loses focus: coming back finds it as it was
        onBlur={() => {
          if (!query.trim() && searchOpen && window.document.hasFocus()) closeSearch()
        }}
        placeholder={t("viewer.search.label")}
        spellCheck={false}
        autoComplete="off"
        className="-outline-offset-2 h-10 w-full min-w-0 rounded-full bg-background-blur pr-3 pl-10 text-base focus-visible:outline-2 sm:h-9 sm:text-sm [&::-webkit-search-cancel-button]:appearance-none"
      />
      {/* Beside the field it closes and clears; in the top row from sm, where the field always shows, only once in use */}
      {(sideTools || searchOpen || query || searched) && (
        <Button
          type="button"
          variant="glass"
          size="icon"
          className="shrink-0 max-sm:size-10"
          aria-label={t("viewer.search.close")}
          onClick={() => {
            closeSearch()
            searchToggle.current?.focus()
          }}
        >
          <FiX aria-hidden="true" />
        </Button>
      )}
    </form>
  )

  // The arrows first, where they stay put whatever the text says; the cross closes the search and clears it
  // The count on the left, the arrows at the far right
  const searchStatus = searched && (
    <div className="typo-body-medium flex items-center justify-between gap-1 pl-2">
      <span aria-live="polite" className="min-w-0">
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
      </span>
      {!searching && matches.length > 0 && (
        <div className="flex shrink-0 items-center gap-1">
          <Button variant="glass" size="icon" aria-label={t("viewer.search.previous")} onClick={() => nextMatch(-1)}>
            <FiChevronLeft aria-hidden="true" />
          </Button>
          <Button variant="glass" size="icon" aria-label={t("viewer.search.next")} onClick={() => nextMatch(1)}>
            <FiChevronRight aria-hidden="true" />
          </Button>
        </div>
      )}
    </div>
  )

  const searchButton = (className: string) => (
    <Button
      ref={searchToggle}
      variant="glass"
      size="icon"
      className={cn(className, expandedClass)}
      aria-label={t("viewer.search.label")}
      aria-expanded={searchOpen}
      aria-controls="pdf-search-form"
      // The field keeps the focus: leaving it would close the search before this click, which would open it again
      onMouseDown={(event) => searchOpen && event.preventDefault()}
      onClick={() => {
        setFitOpen(false)
        if (searchOpen) closeSearch()
        else setSearchOpen(true)
      }}
    >
      <FiSearch aria-hidden="true" className={iconClass} />
    </Button>
  )

  const downloadButton = (
    <Button asChild variant="glass" size="icon" className={controlClass}>
      <a href={fileHref} download={getDocumentFileName(document)} aria-label={t("download", { title: document.title })}>
        <FiDownload aria-hidden="true" className={iconClass} />
      </a>
    </Button>
  )

  const closeButton = (
    <DialogPrimitive.Close asChild>
      <Button variant="glass" size="icon" className={controlClass} aria-label={tActions("close")}>
        <FiX aria-hidden="true" className={iconClass} />
      </Button>
    </DialogPrimitive.Close>
  )

  // Kept while hidden: closing the drawer animates its thumbnails out, and reopening it finds them drawn
  const thumbnails = (
    <div data-thumbnails className="scrollbar-glass flex min-h-0 flex-1 flex-col gap-2 overflow-auto p-2">
      {pdf &&
        Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
          <PdfThumbnail
            key={number}
            pdf={pdf}
            number={number}
            selected={page === number}
            aspect={firstPage.width / firstPage.height}
            onSelect={goToPage}
          />
        ))}
    </div>
  )

  // Above the page, a column beside it
  const pages = (
    <aside
      id="pdf-pages"
      aria-label={t("viewer.pages.label")}
      className={cn(
        "w-32 shrink-0 flex-col overflow-hidden rounded-[var(--pdf-control-radius)] bg-background-blur backdrop-blur-md [--pdf-thumbnail-radius:calc(var(--pdf-control-radius)-8px)] lg:w-56",
        sidebar ? "flex" : "hidden"
      )}
    >
      {thumbnails}
    </aside>
  )

  // With the tools in a column, the title and the thumbnails float over the page's top-left corner: the page keeps the
  // whole area. Closed, the pill shrinks to the button that opens them; open, the title is part of that button too.
  // A button of its own, not `Button`: the viewer takes the blur off its buttons, and this one floats over the page
  const titlePill = (
    <div className="pointer-events-none absolute top-2 left-2 z-20 flex" style={{ maxWidth: titleWidth }}>
      <button
        type="button"
        className="press-feedback hover:glass-glow pointer-events-auto flex min-w-0 items-center rounded-full bg-background-blur shadow-sm outline-none ring-1 ring-black/5 backdrop-blur-md focus-visible:ring-[3px] focus-visible:ring-slate-950/50 dark:ring-white/10 dark:focus-visible:ring-slate-300/50"
        title={sidebar ? undefined : t("viewer.pages.toggle")}
        aria-label={t("viewer.pages.toggle")}
        aria-expanded={sidebar}
        aria-controls="pdf-pages"
        onClick={sidebarToggle}
      >
        <span className={cn(controlClass, "flex shrink-0 items-center justify-center")}>
          <FiSidebar aria-hidden="true" className={iconClass} />
        </span>
        {/* Collapses to nothing with the thumbnails; still the dialog's name */}
        <span
          className={cn(
            "grid min-w-0 transition-[grid-template-columns,opacity] motion-reduce:transition-none",
            drawerMotionClass,
            sidebar ? "grid-cols-[1fr]" : "grid-cols-[0fr] opacity-0"
          )}
        >
          <Tooltip content={document.title} whenTruncated>
            {/* A span, not the heading: a button holds only text */}
            <DialogPrimitive.Title asChild>
              <span className="typo-title-small min-w-0 overflow-hidden text-left text-text-primary">
                <span data-truncate className="block truncate pr-4 pl-0.5">
                  {document.title}
                </span>
              </span>
            </DialogPrimitive.Title>
          </Tooltip>
        </span>
      </button>
    </div>
  )

  const drawer = (
    <aside
      id="pdf-pages"
      aria-label={t("viewer.pages.label")}
      inert={!sidebar}
      className={cn(
        "absolute top-13 bottom-2 left-2 z-10 flex w-56 origin-top-left flex-col overflow-hidden rounded-[calc(var(--pdf-control-radius)-8px)] bg-background-blur shadow-lg ring-1 ring-black/5 backdrop-blur-md transition-[opacity,translate,scale,visibility] [--pdf-thumbnail-radius:calc(var(--pdf-control-radius)-16px)] motion-reduce:transition-none dark:ring-white/10",
        drawerMotionClass,
        !sidebar && "-translate-x-3 invisible scale-[0.98] opacity-0"
      )}
    >
      {thumbnails}
    </aside>
  )

  return (
    // The dialog's glass is the backdrop its buttons blur: theirs blurred only its flat fill, yet was drawn again on every
    // frame the pages scrolled beside them
    <div ref={root} className="flex min-h-0 flex-1 flex-col gap-2 p-2 [&_[data-slot=button]]:backdrop-blur-none">
      {/* With the tools in a column there is no top row: the title floats over the page and the buttons go on the
          right, so the page gets the whole height */}
      {!sideTools && (
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex min-w-0 flex-1 basis-40 items-center gap-2">
            {sidebarButton}
            <DialogPrimitive.Title className="typo-title-medium flex min-w-0 flex-1 items-center gap-2 text-text-primary">
              <FiFile aria-hidden="true" className="size-4.5 shrink-0 text-blue-secondary" />
              <span className="truncate">{document.title}</span>
            </DialogPrimitive.Title>
          </div>
          <div className="flex items-center gap-1 max-sm:order-1 max-sm:w-full max-sm:justify-between sm:gap-2">
            <Button
              ref={fitToggle}
              variant="glass"
              size="icon"
              className="size-10 sm:hidden"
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
            {fitButtons(false)}
            {zoomButtons(false)}
            {searchButton("size-10 sm:hidden")}
          </div>
          {fitOpen && (
            <fieldset
              id="pdf-fit-options"
              aria-label={t("viewer.fit.label")}
              disabled={!ready}
              className="order-2 grid w-full grid-cols-3 gap-1 rounded-full bg-background-blur p-1 sm:hidden"
            >
              {(["actual", "width", "height"] as const).map((value) => (
                <Button
                  key={value}
                  variant="glass"
                  className="h-9 px-2 aria-pressed:bg-blue-tertiary aria-pressed:text-text-accent-lightbg"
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
          {searchForm(cn("max-sm:order-3 max-sm:w-full sm:flex sm:w-52 lg:w-60", searchOpen ? "flex" : "hidden"))}
          {downloadButton}
          {closeButton}
        </div>
      )}
      {!sideTools && searchStatus}
      <div className="flex min-h-0 flex-1 gap-2">
        {!sideTools && pages}
        <div className="relative flex min-w-0 flex-1">
          {/* Every match is tinted; the one moved to, stronger. A rule rather than a class on the mark: the text layers
              are drawn again as pages scroll in, and this finds the mark in whichever one holds it. Outside the stack
              of pages, which counts its children as pages */}
          {matchIndex >= 0 && (
            <style>{`.textLayer mark[data-match="${matchIndex}"]{background-color:var(--pdf-match-current)}`}</style>
          )}
          {sideTools && titlePill}
          {sideTools && drawer}
          <section
            ref={viewport}
            onScroll={onScroll}
            className="scrollbar-glass min-h-0 min-w-0 flex-1 overflow-auto rounded-[var(--pdf-control-radius)] bg-slate-900/5 dark:bg-black/20"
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
                // Two pages side by side meet in the middle: the left one leans right, the right one left
                className={cn(
                  "relative w-max min-w-full gap-2 p-2",
                  twoPages ? "grid grid-cols-[1fr_1fr] content-start" : "flex flex-col",
                  searched && "pdf-searching"
                )}
              >
                {Array.from({ length: pageCount }, (_, index) => {
                  const number = index + 1
                  const measured = pageSizes.get(number)
                  const drawn = nearbyPages.has(number)
                  const dimensions = measured ?? estimatedPageSize
                  const width = getPageWidth(dimensions, size, fit, zoom, columns, reserved)
                  const height = (width * dimensions.height) / dimensions.width
                  return (
                    <PdfPage
                      key={number}
                      number={number}
                      width={width}
                      height={height}
                      measured={!!measured}
                      drawn={drawn}
                      // Only a drawn page waits for the scroll to stop: the others aren't rendered again when it starts
                      settled={!scrolling || !drawn}
                      // Two pages side by side meet in the middle
                      align={!twoPages ? "center" : number % 2 ? "end" : "start"}
                      // Give the last page enough space to reach the same scroll position as the other pages.
                      minHeight={number === pageCount ? size.height - 2 * PAGE_MARGIN : undefined}
                      shift={getShift(getRowWidth(width))}
                      renderText={renderText}
                      onMeasure={measurePage}
                      onRenderState={reportRenderError}
                    />
                  )
                })}
              </Document>
            )}
          </section>
          {sideTools && searchOpen && (
            // Clear of the page's scrollbar: its 12px track, then the same 8px as the other edges. Concentric with the
            // round field and buttons 6px in
            <div className="absolute top-2 right-5 z-10 flex w-80 flex-col gap-1 rounded-[calc(var(--pdf-control-radius)+6px)] bg-background-blur p-1.5 shadow-lg ring-1 ring-black/5 backdrop-blur-md dark:ring-white/10">
              {searchForm("flex")}
              {searchStatus}
            </div>
          )}
        </div>
        {sideTools && (
          // The document's actions at the top, the view's controls at the bottom
          <div className="flex shrink-0 flex-col items-center gap-2">
            {closeButton}
            {searchButton(controlClass)}
            {downloadButton}
            <div className="mt-auto flex flex-col items-center gap-2">
              {twoPagesAvailable && (
                <Button
                  variant="glass"
                  size="icon"
                  className={cn(controlClass, pressedClass)}
                  title={t("viewer.twoPages")}
                  aria-label={t("viewer.twoPages")}
                  aria-pressed={twoPages}
                  disabled={!ready}
                  onClick={toggleTwoPages}
                >
                  <FiBookOpen aria-hidden="true" className={iconClass} />
                </Button>
              )}
              {fitButtons(true)}
              {zoomButtons(true)}
            </div>
          </div>
        )}
      </div>
      {renderErrors.has(page) && (
        <p role="alert" className="typo-body-medium text-center">
          {t("viewer.zoom.error")}
        </p>
      )}
      <div className="flex items-center justify-center gap-2 lg:hidden">
        <Button
          variant="glass"
          size="icon"
          aria-label={t("viewer.pages.previous")}
          disabled={!ready || page <= 1}
          onClick={() => goToPage(page - 1)}
        >
          <FiChevronLeft aria-hidden="true" />
        </Button>
        <output className="typo-label-large tabular-nums">
          {t("viewer.pages.countLong", { page, total: pageCount || "–" })}
        </output>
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
    </div>
  )
}
