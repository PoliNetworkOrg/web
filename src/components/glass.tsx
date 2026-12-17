import {
  type GlassProps,
  GlassProvider,
  glassColors,
  glassThemeTint,
  Glass as LiquidGlass,
  withPreset,
} from "@polinetwork/glass"
import { useTheme } from "next-themes"
import {
  type ComponentProps,
  type CSSProperties,
  createContext,
  type ReactNode,
  useContext,
  useState,
  useSyncExternalStore,
} from "react"
import { GlassTuningContext, GlassTuningProvider } from "@/components/glass-tuner"
import { cn } from "@/lib/utils"
import { useRoutePathname } from "@/utils/use-route-pathname"

/**
 * Layers of the floating glass. A 3D glass bends the capture of the page, which leaves out every 3D glass and what it
 * holds; on a higher layer it bends what is on the screen behind it, the 3D glass of the layers below included (a
 * popover over the header). Each one is above the ones it covers, as its z-index already is. The CSS glass is not on
 * any layer: it is part of the capture (see {@link Glass}).
 */
export const GLASS_LAYER = {
  /** Popovers inside the page, which scroll under the header */
  page: 1,
  /** The header and what is fixed to the screen */
  chrome: 2,
  /** Portalled popovers, which open over the header */
  overlay: 3,
} as const

/**
 * The package puts `position: relative` and `z-index: 1` inline, which beat the classes: unset them, so a `fixed` or
 * `absolute` given to the glass applies, and give the same defaults as classes, which a call site can override.
 * `isolate` stands in for the z-index: the glass is drawn on a child at `z-index: -1`, which needs a stacking context.
 */
const UNSET_POSITION: CSSProperties = { position: undefined, zIndex: undefined }
const BASE = "relative isolate"

/**
 * The `ref` is left out on purpose: the package's glass keeps its own on the element and a passed one would replace
 * it, so the glass would never measure itself. Put the ref on an element around or inside it (and don't give a glass
 * to a Radix `asChild`, which passes one).
 */
type DivProps = Omit<ComponentProps<"div">, "ref" | "color" | "children"> & { children?: ReactNode }

/**
 * The package marks every glass `glass-ignore`, which leaves it and all it holds out of the capture of the page. The
 * layers only see the glass the renderer draws, the 3D one, so a CSS glass was in neither: a card, its text included,
 * vanished under the header. Unset, the CSS glass is captured as it looks (its tint, edges and content; a backdrop
 * filter isn't drawn in the capture, so not its blur), and the 3D glass above it bends it as it bends the page.
 */
const CAPTURED = { "glass-ignore": undefined }

/**
 * The color and options of the glass for the current theme: the package measures a dark glass with its own tint (more
 * of what is behind it shows through, and its shadows are lifted), so the color and the tint change together. The
 * server and the hydration render are light: the saved theme is read on the client's first render, and React does not
 * patch the styles of a hydrated tree that differ from the server's, so a dark glass there would stay light.
 */
const subscribe = () => () => {}
function useGlassTheme() {
  const { resolvedTheme } = useTheme()
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
  const theme = hydrated && resolvedTheme === "dark" ? "dark" : "light"
  return { color: glassColors[theme], tint: glassThemeTint[theme] }
}

/**
 * Glass for what sits on the page's background (cards, accordions, fields, the footer): the CSS glass of
 * `@polinetwork/glass`, which blurs and tints what is behind it with the same rim, stroke and shadow as the 3D one.
 */
export function Glass({ className, style, children, ...props }: DivProps) {
  const { color, tint } = useGlassTheme()
  const tuned = useContext(GlassTuningContext)
  return (
    <LiquidGlass
      disable3D
      options={tuned ?? withPreset("regular", { tint })}
      color={color}
      className={cn(BASE, "rounded-lg p-4", className)}
      style={{ ...UNSET_POSITION, ...style }}
      {...CAPTURED}
      {...props}
    >
      {children}
    </LiquidGlass>
  )
}

type FloatingGlassProps = DivProps &
  Pick<GlassProps, "interactive" | "claimTouch"> & {
    /** One of {@link GLASS_LAYER} */
    layer: number
    options?: GlassProps["options"]
  }

/**
 * Glass for what floats over the page (the fixed header, menus, popovers, toasts): the 3D glass, which bends the page
 * behind it at its edges. Where the device can't draw it, the package falls back to the CSS glass by itself. A glass
 * inside another glass, in the React tree, is always the CSS one.
 */
export function FloatingGlass({ className, style, children, layer, options, ...props }: FloatingGlassProps) {
  const { color, tint } = useGlassTheme()
  const tuned = useContext(GlassTuningContext)
  return (
    <LiquidGlass
      layer={layer}
      options={options ?? tuned ?? withPreset("regular", { tint })}
      color={color}
      className={cn(BASE, className)}
      style={{ ...UNSET_POSITION, ...style }}
      {...props}
    >
      {children}
    </LiquidGlass>
  )
}

const RecaptureContext = createContext<() => void>(() => {})

/**
 * Captures the page again once it looks as it will stay. A navigation is captured as soon as the new page is rendered,
 * but a page (or background) that fades in is still transparent then: what fades in calls this when it is done.
 */
export const useGlassRecapture = () => useContext(RecaptureContext)

/**
 * Captures the page for the 3D glass, again on every navigation (the page under the header is a new one) and when the
 * theme changes: the capture keeps the colors it was taken with.
 */
export function GlassRoot({ children }: { children: ReactNode }) {
  const pathname = useRoutePathname()
  const { resolvedTheme } = useTheme()
  const { tint } = useGlassTheme()
  const [settled, setSettled] = useState(0)
  return (
    <RecaptureContext value={() => setSettled((count) => count + 1)}>
      <GlassProvider deps={[pathname, settled, resolvedTheme]}>
        {import.meta.env.DEV ? <GlassTuningProvider tint={tint}>{children}</GlassTuningProvider> : children}
      </GlassProvider>
    </RecaptureContext>
  )
}
