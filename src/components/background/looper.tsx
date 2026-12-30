import type { CSSProperties } from "react"
import { Shape } from "@/components/shapes"
import { cn } from "@/lib/utils"

/** Size of Figma's looper, `assets/shapes/looper.svg` and `looper-dark.svg` */
const VIEW = { width: 1610, height: 1562 }

export const LOOPER_ASPECT = VIEW.height / VIEW.width

/**
 * The looper as Figma's own SVG. The browser draws the vector at its final size and angle, so its hairlines stay sharp
 * at any pixel density. It is slow to redraw (~10 FPS in Firefox when animated), so keep it still.
 */
export function Looper({ className, style }: { className?: string; style?: CSSProperties }) {
  // `h-auto`: the image's height attribute would otherwise win over the aspect ratio the caller gives. `zIndex: auto`
  // undoes the shape's `-z-10`, so the loopers stay over the blobs of the scene
  return <Shape variant="looper" className={cn("block h-auto", className)} style={{ zIndex: "auto", ...style }} />
}
