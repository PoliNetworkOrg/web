import useEmblaCarousel, { type UseEmblaCarouselType } from "embla-carousel-react"
import * as React from "react"
import { useTranslations } from "use-intl"
import { cn } from "@/lib/utils"

type CarouselApi = UseEmblaCarouselType[1]
type UseCarouselParameters = Parameters<typeof useEmblaCarousel>
type CarouselOptions = UseCarouselParameters[0]
type CarouselPlugin = UseCarouselParameters[1]

type CarouselProps = {
  opts?: CarouselOptions
  plugins?: CarouselPlugin
  orientation?: "horizontal" | "vertical"
  setApi?: (api: CarouselApi) => void
  /** Milliseconds between automatic advances, or `false` to keep the carousel still. */
  autoplay?: number | false
}

const AUTOPLAY_MS = 4000

type CarouselContextProps = {
  carouselRef: ReturnType<typeof useEmblaCarousel>[0]
  api: ReturnType<typeof useEmblaCarousel>[1]
  scrollPrev: () => void
  scrollNext: () => void
  canScrollPrev: boolean
  canScrollNext: boolean
  selectedIndex: number
  scrollSnaps: number[]
} & CarouselProps

const CarouselContext = React.createContext<CarouselContextProps | null>(null)

function useCarousel() {
  const context = React.useContext(CarouselContext)

  if (!context) {
    throw new Error("useCarousel must be used within a <Carousel />")
  }

  return context
}

function Carousel({
  orientation = "horizontal",
  opts,
  setApi,
  plugins,
  autoplay = AUTOPLAY_MS,
  className,
  children,
  onPointerEnter,
  onPointerLeave,
  onFocusCapture,
  onBlurCapture,
  ...props
}: React.ComponentProps<"section"> & CarouselProps) {
  const [carouselRef, api] = useEmblaCarousel(
    {
      ...opts,
      breakpoints: { ...opts?.breakpoints, "(prefers-reduced-motion: reduce)": { duration: 0 } },
      axis: orientation === "horizontal" ? "x" : "y",
    },
    plugins
  )
  const [canScrollPrev, setCanScrollPrev] = React.useState(false)
  const [canScrollNext, setCanScrollNext] = React.useState(false)
  const [selectedIndex, setSelectedIndex] = React.useState(0)
  const [scrollSnaps, setScrollSnaps] = React.useState<number[]>([])
  // Autoplay pauses while the pointer or focus is inside, and stops for good once the user drags the carousel
  const [hovered, setHovered] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const paused = hovered || focused
  const [stopped, setStopped] = React.useState(false)
  const [reducedMotion, setReducedMotion] = React.useState(false)

  const onSelect = React.useCallback((api: CarouselApi) => {
    if (!api) return
    setCanScrollPrev(api.canScrollPrev())
    setCanScrollNext(api.canScrollNext())
    setSelectedIndex(api.selectedScrollSnap())
    setScrollSnaps(api.scrollSnapList())
  }, [])

  const scrollPrev = React.useCallback(() => {
    api?.scrollPrev()
  }, [api])

  const scrollNext = React.useCallback(() => {
    api?.scrollNext()
  }, [api])

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLElement>) => {
      if (orientation === "vertical") {
        if (event.key === "ArrowUp") {
          event.preventDefault()
          scrollPrev()
        } else if (event.key === "ArrowDown") {
          event.preventDefault()
          scrollNext()
        }
      } else if (event.key === "ArrowLeft") {
        event.preventDefault()
        scrollPrev()
      } else if (event.key === "ArrowRight") {
        event.preventDefault()
        scrollNext()
      }
    },
    [orientation, scrollPrev, scrollNext]
  )

  React.useEffect(() => {
    if (!api || !setApi) return
    setApi(api)
  }, [api, setApi])

  React.useEffect(() => {
    if (!api) return
    onSelect(api)
    api.on("reInit", onSelect)
    api.on("select", onSelect)

    return () => {
      api.off("reInit", onSelect)
      api.off("select", onSelect)
    }
  }, [api, onSelect])

  // The press in progress and where the slides were when it began. Embla reports `pointerDown` for every touch, page
  // scrolls and taps included, so only a press that moves the slides counts as a drag
  const press = React.useRef<{ start: number } | null>(null)

  React.useEffect(() => {
    if (!api) return
    const down = () => {
      press.current = { start: api.scrollProgress() }
    }
    const up = () => {
      press.current = null
    }
    // Embla freezes the slides on `pointerDown`, so while pressed they only move because of the drag
    const scroll = () => {
      if (press.current && api.scrollProgress() !== press.current.start) setStopped(true)
    }
    // A short drag can end before its first frame: Embla then picks the next slide on release, emitting `select`
    // before `pointerUp`
    const select = () => {
      if (press.current) setStopped(true)
    }
    api.on("pointerDown", down)
    api.on("pointerUp", up)
    api.on("scroll", scroll)
    api.on("select", select)
    return () => {
      api.off("pointerDown", down)
      api.off("pointerUp", up)
      api.off("scroll", scroll)
      api.off("select", select)
    }
  }, [api])

  React.useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReducedMotion(motion.matches)
    update()
    motion.addEventListener("change", update)
    return () => motion.removeEventListener("change", update)
  }, [])

  React.useEffect(() => {
    if (!api || autoplay === false || reducedMotion || paused || stopped || scrollSnaps.length < 2) return
    let interval: ReturnType<typeof setInterval> | undefined
    let visible = false
    const sync = () => {
      clearInterval(interval)
      if (!visible || document.hidden) return
      interval = setInterval(() => {
        if (press.current) return
        if (api.canScrollNext()) api.scrollNext()
        else api.scrollTo(0)
      }, autoplay)
    }
    const observer = new IntersectionObserver((entries) => {
      visible = entries.at(-1)?.isIntersecting ?? false
      sync()
    })
    observer.observe(api.rootNode())
    document.addEventListener("visibilitychange", sync)
    return () => {
      clearInterval(interval)
      observer.disconnect()
      document.removeEventListener("visibilitychange", sync)
    }
  }, [api, autoplay, reducedMotion, paused, stopped, scrollSnaps.length])

  return (
    <CarouselContext.Provider
      value={{
        carouselRef,
        api: api,
        opts,
        orientation: orientation || (opts?.axis === "y" ? "vertical" : "horizontal"),
        scrollPrev,
        scrollNext,
        canScrollPrev,
        canScrollNext,
        selectedIndex,
        scrollSnaps,
      }}
    >
      <section
        onKeyDownCapture={handleKeyDown}
        // Pointer events rather than mouse ones: a tap fires a synthetic `mouseenter` but no `mouseleave` until the next
        // tap elsewhere, which would leave the carousel paused on touch screens
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setHovered(true)
          onPointerEnter?.(event)
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") setHovered(false)
          onPointerLeave?.(event)
        }}
        onFocusCapture={(event) => {
          setFocused(true)
          onFocusCapture?.(event)
        }}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
          onBlurCapture?.(event)
        }}
        className={cn("relative", className)}
        data-slot="carousel"
        {...props}
      >
        {children}
      </section>
    </CarouselContext.Provider>
  )
}

function CarouselContent({ className, ...props }: React.ComponentProps<"div">) {
  const { carouselRef, orientation } = useCarousel()

  return (
    <div ref={carouselRef} className="overflow-hidden" data-slot="carousel-content">
      <div className={cn("flex", orientation === "horizontal" ? "-ml-4" : "-mt-4 flex-col", className)} {...props} />
    </div>
  )
}

function CarouselItem({ className, ...props }: React.ComponentProps<"fieldset">) {
  const { orientation } = useCarousel()

  return (
    <fieldset
      aria-roledescription="slide"
      data-slot="carousel-item"
      // The 3D glass over the slides (the header) follows them as they move, instead of showing where they were when the
      // page was captured
      glass-layer=""
      className={cn("min-w-0 shrink-0 grow-0 basis-full", orientation === "horizontal" ? "pl-4" : "pt-4", className)}
      {...props}
    />
  )
}

/** How many dots show before the dots' row is measured (on the server, and on the first render) */
const INITIAL_DOTS = 7
/** A dot's box and the gap between two, in px (`size-4`, `gap-1.5`) */
const DOT = 16
const DOT_GAP = 6

function CarouselDots({ className, ...props }: React.ComponentProps<"div">) {
  const { api, scrollSnaps, selectedIndex } = useCarousel()
  const t = useTranslations("common.carousel")
  // As many dots as the row's width holds, an odd number so the selected one can sit in the middle
  const row = React.useRef<HTMLDivElement>(null)
  const [fit, setFit] = React.useState(INITIAL_DOTS)
  const hasDots = scrollSnaps.length > 1
  React.useEffect(() => {
    const element = row.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return
      const count = Math.max(3, Math.floor((entry.contentRect.width + DOT_GAP) / (DOT + DOT_GAP)))
      setFit(count % 2 ? count : count - 1)
    })
    observer.observe(element)
    return () => observer.disconnect()
    // The row only exists once there are two slides or more
  }, [hasDots])

  // When the slide changes while a dot has focus (the arrow keys move the slides, not the focus), the focus follows the
  // selected dot: the one it was on may have slid out of the window, out of sight behind its edges
  const dots = React.useRef<(HTMLButtonElement | null)[]>([])
  React.useEffect(() => {
    const selected = dots.current[selectedIndex]
    const focused = document.activeElement
    if (selected && focused !== selected && focused instanceof HTMLElement && row.current?.contains(focused)) {
      selected.focus({ preventScroll: true })
    }
  }, [selectedIndex])

  if (!hasDots) return null

  // With more dots than fit, a window of them follows the selected one, kept in the middle until either end
  const windowed = scrollSnaps.length > fit
  const first = windowed ? Math.min(Math.max(selectedIndex - Math.floor(fit / 2), 0), scrollSnaps.length - fit) : 0
  const last = windowed ? first + fit - 1 : scrollSnaps.length - 1

  return (
    <div ref={row} data-slot="carousel-dots" className={cn("-my-2 py-2", className)} {...props}>
      <div
        className={cn("mx-auto overflow-hidden", !windowed && "w-fit")}
        style={windowed ? { width: fit * DOT + (fit - 1) * DOT_GAP } : undefined}
      >
        <div
          className="flex items-center gap-1.5 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out"
          style={windowed ? { transform: `translateX(-${first * (DOT + DOT_GAP)}px)` } : undefined}
        >
          {scrollSnaps.map((_, index) => {
            // The dots at the window's edges shrink when more lie beyond them
            const edge =
              windowed && ((index === first && first > 0) || (index === last && last < scrollSnaps.length - 1))
            return (
              <button
                // Snap positions aren't unique (they can repeat with `containScroll: false`); the list is index-addressed
                // biome-ignore lint/suspicious/noArrayIndexKey: one dot per snap index
                key={index}
                ref={(element) => {
                  dots.current[index] = element
                }}
                type="button"
                aria-label={t("goTo", { number: index + 1 })}
                aria-current={selectedIndex === index}
                // Dots outside the window are out of sight, so out of the tab order too
                tabIndex={index < first || index > last ? -1 : undefined}
                onClick={() => api?.scrollTo(index)}
                className={cn(
                  "group after:-inset-y-2 relative grid size-4 shrink-0 place-items-center rounded-full outline-none after:absolute after:inset-x-0 focus-visible:ring-2 focus-visible:ring-blue-secondary focus-visible:ring-offset-2 motion-safe:transition-transform",
                  edge && "scale-50"
                )}
              >
                <span className="group-hover:glass-glow size-4 rounded-full border border-slate-500 bg-background-blur group-aria-[current=true]:border-blue-primary group-aria-[current=true]:bg-blue-primary motion-safe:scale-75 motion-safe:transition-transform motion-safe:group-aria-[current=true]:scale-100 motion-reduce:size-3 motion-reduce:group-aria-[current=true]:size-4" />
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export { type CarouselApi, Carousel, CarouselContent, CarouselDots, CarouselItem }
