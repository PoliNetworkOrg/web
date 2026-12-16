import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { useGlassRecapture } from "@/components/glass"
import { Shape } from "@/components/shapes"
import { cn } from "@/lib/utils"
import { hasFooter } from "@/utils/footer-routes"
import { useRoutePathname } from "@/utils/use-route-pathname"
import { animateScene } from "./animate"
import { LOOPER_ASPECT, Looper, loadLooperLine, looperLine } from "./looper"
import { MEASURE_SCRIPT, measureScene } from "./measure"
import { figmaScene, type SceneShape, sceneSegment } from "./scene"

/** Where the background moves: wide screens with a mouse, and no request to reduce motion */
const ANIMATED_MEDIA = "(min-width: 48rem) and (pointer: fine) and (prefers-reduced-motion: no-preference)"

/** Rendered on the server, before the page height can be measured */
const INITIAL_SEGMENTS = 2

/**
 * Sections whose pages are steps of one flow: moving between them keeps the same background instead of drawing a
 * new one for every page (the groups wizard, its results, the extra groups; the course guides).
 */
const SHARED_SCENES = ["/gruppi", "/guide/corso"]

/** Pages drawn as a dialog over another one: the page behind keeps its background, the dialog's blur covers it */
const OVERLAYS = [{ prefix: "/documenti/view/", page: "/documenti" }]

const sceneKey = (pathname: string) =>
  OVERLAYS.find(({ prefix }) => pathname.startsWith(prefix))?.page ??
  SHARED_SCENES.find((root) => pathname === root || pathname.startsWith(`${root}/`)) ??
  pathname

/**
 * False until the first scene has mounted: the first page's background is shown as the server rendered it, the scene
 * of every page reached by navigating afterwards fades in instead of popping in place of the previous one.
 */
const session: { navigated: boolean } = { navigated: false }

/**
 * Animated decorative background shared by every page. It covers the whole
 * page (footer included). Pages drawn in Figma get their shapes from
 * `figmaScene`; the others are split into `--bg-segment` tall segments, each
 * filled with shapes from `sceneSegment`. Both are animated by `animateScene`.
 * Every page (or flow, see `SHARED_SCENES`) gets a fresh scene, rendered
 * directly in its final place.
 */
export function Background() {
  const pathname = useRoutePathname()
  const key = sceneKey(pathname)
  return <Scene key={key} pathname={key} footer={hasFooter(pathname)} shared={SHARED_SCENES.includes(key)} />
}

/**
 * `shared`: the scene of a flow (see `SHARED_SCENES`). Its Figma shapes are spread over the content as tall as it was
 * when the flow opened, not as it is now, so moving to a taller or shorter step doesn't move them.
 */
function Scene({ pathname, footer, shared }: { pathname: string; footer: boolean; shared: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [segments, setSegments] = useState(INITIAL_SEGMENTS)
  // Pages composed in Figma keep their layout; the others get a generated segment per screen of page
  const [animated, setAnimated] = useState(false)
  const fixedShapes = useMemo(() => figmaScene(pathname), [pathname])
  const shapes = useMemo(
    () => fixedShapes ?? Array.from({ length: segments }, (_, i) => sceneSegment(pathname, i)).flat(),
    [fixedShapes, pathname, segments]
  )
  const [fadeIn] = useState(() => session.navigated)
  const [faded, setFaded] = useState(false)
  const recaptureGlass = useGlassRecapture()

  useEffect(() => {
    session.navigated = true
  }, [])

  // The first page's scene fades in from CSS (`data-measured="parse"`), often before hydration, so no event tells when it
  // is done. The capture copies the attribute too, and the fade would start over from opacity 0 in it
  useEffect(() => {
    const el = ref.current
    if (el?.dataset.measured !== "parse") return
    void Promise.allSettled(el.getAnimations().map((animation) => animation.finished)).then(() => {
      el.dataset.measured = "1"
      recaptureGlass()
    })
  }, [recaptureGlass])

  // a layout effect, so the shapes are placed by the measured footer before the new page is painted. On the first
  // page the inline script (`SceneMeasure`) already measured it before the first paint: this finds the same values.
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      const count = measureScene(el)
      if (!fixedShapes && count) setSegments(count)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    const footerEl = footer ? el.parentElement?.querySelector<HTMLElement>(":scope > footer") : null
    if (footerEl) observer.observe(footerEl)
    return () => observer.disconnect()
  }, [fixedShapes, footer])

  useEffect(() => {
    const media = matchMedia(ANIMATED_MEDIA)
    let cancelled = false
    const sync = () => {
      if (!media.matches || document.hidden) return setAnimated(false)
      // The animated loopers are drawn from `looper-line.webp`: the static SVG stays until it is decoded, so the
      // loopers never show up empty while it downloads
      loadLooperLine().then((loaded) => {
        if (!cancelled && loaded && media.matches && !document.hidden) setAnimated(true)
      })
    }
    sync()
    media.addEventListener("change", sync)
    document.addEventListener("visibilitychange", sync)
    return () => {
      cancelled = true
      media.removeEventListener("change", sync)
      document.removeEventListener("visibilitychange", sync)
    }
  }, [])

  // Read by the animation loop on every frame: a taller page adds shapes without restarting the loop
  const shapesRef = useRef(shapes)
  useLayoutEffect(() => {
    shapesRef.current = shapes
  }, [shapes])
  useLayoutEffect(() => {
    if (ref.current && animated) return animateScene(ref.current, () => shapesRef.current)
  }, [animated])

  return (
    <>
      {/* Fetched in parallel with the page where the background moves, ignored by phones */}
      <link rel="preload" as="image" href={looperLine.src} media={ANIMATED_MEDIA} fetchPriority="low" />
      <div
        ref={ref}
        aria-hidden
        data-scene={pathname}
        data-footer={footer ? undefined : "none"}
        // Hand-composed scenes keep the content height they were first laid out on (until the width changes): opening an
        // accordion or a list makes the page taller, and the shapes must stay where they are rather than slide with it.
        // The footer's shapes still follow the footer
        data-freeze={shared || fixedShapes ? "" : undefined}
        data-page={pathname === "/storia" ? "" : undefined}
        className={cn(
          "shape-scene -z-10 pointer-events-none absolute inset-0 overflow-clip",
          fadeIn && !faded && "[--fade-duration:0.6s] motion-safe:animate-fade-in"
        )}
        // The 3D glass captured the page as the scene started to fade in, still transparent. The class is dropped
        // with the recapture: the capture copies it, and its animation would start over from opacity 0
        onAnimationEnd={(event) => {
          if (!fadeIn || event.target !== event.currentTarget) return
          setFaded(true)
          recaptureGlass()
        }}
      >
        {shapes.map((shape) => (
          <SceneItem key={shape.id} shape={shape} animated={animated && shape.layout !== "mobile"} />
        ))}
      </div>
    </>
  )
}

function SceneItem({ shape, animated }: { shape: SceneShape; animated: boolean }) {
  return (
    <div
      className={cn(
        "absolute",
        shape.layout === "mobile" && "md:hidden",
        shape.layout === "desktop" && "max-md:hidden"
      )}
      style={shape.box}
    >
      <div className="size-full">
        {shape.variant === "looper" ? (
          // drawn in its own aspect ratio, then stretched like the Figma instance and rotated
          <Looper
            animated={animated}
            className="absolute top-1/2 left-0 w-full"
            style={{
              aspectRatio: 1 / LOOPER_ASPECT,
              translate: "0 -50%",
              rotate: `${shape.rotate}deg`,
              scale: shape.stretch ? `1 ${shape.stretch}` : undefined,
            }}
          />
        ) : (
          <Shape
            variant={shape.variant}
            src={shape.image}
            className="size-full"
            style={{ rotate: `${shape.rotate}deg` }}
          />
        )}
      </div>
    </div>
  )
}

/**
 * Placed after the footer in the page wrapper: measures the page as soon as it is parsed, so the first paint already
 * has the background in place (the shapes placed by the footer's height or the content's moved when the page hydrated).
 * Only the server's HTML runs it; React keeps it as it is when hydrating.
 */
export function SceneMeasure() {
  // biome-ignore lint/security/noDangerouslySetInnerHtml: our own code, not content
  return <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: MEASURE_SCRIPT }} />
}
