import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"
import { Shape } from "@/components/shapes"
import { cn } from "@/lib/utils"
import { hasFooter } from "@/utils/footer-routes"
import { useRoutePathname } from "@/utils/use-route-pathname"
import { LOOPER_ASPECT, Looper } from "./looper"
import { MEASURE_SCRIPT, measureScene } from "./measure"
import { figmaScene, type SceneShape, sceneSegment } from "./scene"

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
 * Decorative background shared by every page. It covers the whole
 * page (footer included). Pages drawn in Figma get their shapes from
 * `figmaScene`; the others are split into `--bg-segment` tall segments, each
 * filled with shapes from `sceneSegment`.
 * Every page (or flow, see `SHARED_SCENES`) gets a fresh scene, rendered
 * directly in its final place.
 */
export function Background() {
  const pathname = useRoutePathname()
  const key = sceneKey(pathname)
  return <Scene key={key} pathname={key} footer={hasFooter(pathname)} shared={SHARED_SCENES.includes(key)} />
}

const DESKTOP_MEDIA = "(min-width: 48rem)"

const subscribeDesktop = (onChange: () => void) => {
  const media = matchMedia(DESKTOP_MEDIA)
  media.addEventListener("change", onChange)
  return () => media.removeEventListener("change", onChange)
}

/** The Figma frame that shows at this width; `null` on the server and while hydrating, when both are in the page */
const useActiveLayout = () =>
  useSyncExternalStore<"mobile" | "desktop" | null>(
    subscribeDesktop,
    () => (matchMedia(DESKTOP_MEDIA).matches ? "desktop" : "mobile"),
    () => null
  )

/**
 * `shared`: the scene of a flow (see `SHARED_SCENES`). Its Figma shapes are spread over the content as tall as it was
 * when the flow opened, not as it is now, so moving to a taller or shorter step doesn't move them.
 */
function Scene({ pathname, footer, shared }: { pathname: string; footer: boolean; shared: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [segments, setSegments] = useState(INITIAL_SEGMENTS)
  // The server renders both frames, so the first paint is right at any width; then only the one that shows is kept
  const activeLayout = useActiveLayout()
  // Pages composed in Figma keep their layout; the others get a generated segment per screen of page
  const fixedShapes = useMemo(() => figmaScene(pathname), [pathname])
  const shapes = useMemo(() => {
    if (fixedShapes) {
      return activeLayout ? fixedShapes.filter((shape) => !shape.layout || shape.layout === activeLayout) : fixedShapes
    }
    return Array.from({ length: segments }, (_, i) => sceneSegment(pathname, i)).flat()
  }, [fixedShapes, activeLayout, pathname, segments])
  // When View Transitions cross-fade the whole page, a second 600ms opacity fade on a tall scene container is redundant
  // and forces a full-page offscreen compositing layer.
  const [fadeIn] = useState(
    () =>
      session.navigated && (typeof CSS === "undefined" || !CSS.supports("selector(:active-view-transition-type(a))"))
  )

  useEffect(() => {
    session.navigated = true
  }, [])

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

  return (
    <div
      ref={ref}
      aria-hidden
      // The inline measuring script (`SceneMeasure`) writes the measured heights on this element before hydration
      suppressHydrationWarning
      data-scene={pathname}
      data-footer={footer ? undefined : "none"}
      // Hand-composed scenes keep the content height they were first laid out on (until the width changes): opening an
      // accordion or a list makes the page taller, and the shapes must stay where they are rather than slide with it.
      // The footer's shapes still follow the footer
      data-freeze={shared || fixedShapes ? "" : undefined}
      data-page={pathname === "/storia" ? "" : undefined}
      className={cn(
        "shape-scene -z-10 pointer-events-none absolute inset-0 overflow-clip",
        fadeIn && "[--fade-duration:0.6s] motion-safe:animate-fade-in"
      )}
    >
      {shapes.map((shape) => (
        <SceneItem key={shape.id} shape={shape} />
      ))}
    </div>
  )
}

function SceneItem({ shape }: { shape: SceneShape }) {
  return (
    <div
      className={cn(
        "absolute",
        shape.layout === "mobile" && "md:hidden",
        shape.layout === "desktop" && "max-md:hidden"
      )}
      style={shape.box}
    >
      {shape.variant === "looper" ? (
        // drawn in its own aspect ratio, then stretched like the Figma instance and rotated
        <Looper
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
