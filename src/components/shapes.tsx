import type { CSSProperties } from "react"
import bigBlue from "@/assets/shapes/big-blue.webp?img"
import bigTeal from "@/assets/shapes/big-teal.webp?img"
import darkBigBlue from "@/assets/shapes/dark/big-blue.webp?img"
import darkBigTeal from "@/assets/shapes/dark/big-teal.webp?img"
import darkSmallBlue from "@/assets/shapes/dark/small-blue.webp?img"
import looper from "@/assets/shapes/looper.svg?img"
import looperDark from "@/assets/shapes/looper-dark.svg?img"
import smallBlue from "@/assets/shapes/small-blue.webp?img"
import { blobImage, type ThemedBlob } from "@/components/background/blobs"
import { Image, type StaticImage } from "@/components/image"
import { cn } from "@/lib/utils"

/**
 * The blobs are rasterized from the Figma SVGs (a path with a 50px gaussian
 * blur) for both themes: runtime SVG and CSS filters on dozens of large shapes
 * force offscreen rasterization and crush scroll performance on mobile WebKit.
 * Being so blurry, a small pre-tinted bitmap upscaled looks identical.
 */
const SOURCES = {
  "big-blue": { light: bigBlue, dark: darkBigBlue },
  "big-teal": { light: bigTeal, dark: darkBigTeal },
  "small-blue": { light: smallBlue, dark: darkSmallBlue },
  looper: { light: looper, dark: looperDark },
} as const satisfies Record<string, ThemedBlob>

export type BlobVariant = Exclude<keyof typeof SOURCES, "looper">
export type ShapeVariant = keyof typeof SOURCES

export type ShapeProps = {
  variant: ShapeVariant
  /** Another rendering of the same shape, e.g. a blurrier one (see `@/components/background/blobs`) */
  src?: ThemedBlob
  /** Overrides only the dark-theme image (e.g. a stronger tint for card hover shapes) */
  darkSrc?: StaticImage
  className?: string
  style?: CSSProperties
}

/**
 * Static decorative shape. The page background is composed in
 * `@/components/background`, this is for decorations inside components.
 *
 * Every shape has a pre-baked light and dark asset, switched with CSS (`dark:hidden` / `not-dark:hidden`) so SSR
 * paints the right theme immediately without runtime filters. `loading="lazy"` ensures browsers skip fetching and
 * decoding hidden (`display: none`) and far-offscreen shapes.
 */
export const Shape: React.FC<ShapeProps> = ({ variant, src, darkSrc, className, style }) => {
  const pair = src ?? SOURCES[variant]
  return (
    <>
      <ShapeImage src={pair.light} className={cn(className, "dark:hidden")} style={style} />
      <ShapeImage src={darkSrc ?? pair.dark} className={cn(className, "not-dark:hidden")} style={style} />
    </>
  )
}

function ShapeImage({ src, className, style }: { src: StaticImage; className?: string; style?: CSSProperties }) {
  return (
    <Image
      src={src}
      // Lazy so `display: none` (wrong theme, wrong viewport, hidden mobile hover shapes) and far-below-the-fold
      // shapes are neither downloaded nor decoded into GPU textures until needed.
      loading="lazy"
      unoptimized
      aria-hidden
      alt=""
      className={cn(className, "-z-10 absolute max-w-none select-none")}
      style={style}
    />
  )
}

/** Layer size of the blurred shapes' master components in Figma (the looper has no blur). */
const FIGMA_SHAPE_MASTER_SIZE: Record<ShapeVariant, number | null> = {
  "big-blue": 1062.24,
  "big-teal": 974,
  "small-blue": 354.126,
  looper: null,
}

/** The masters' layer blur: 100px (a 50px standard deviation), which the images include as 100px of bleed per side. */
const FIGMA_SHAPE_BLEED = 100

export type FigmaShapePlacement = {
  variant: ShapeVariant
  /** Center x of the Figma layer, in px from the left edge of the reference box. */
  x: number
  /** Center y of the Figma layer, in px from the top edge of the reference box. */
  y: number
  /** Figma layer width (without blur bleed). */
  w: number
  /** Figma layer height (without blur bleed). */
  h: number
  /** Figma rotation/flip, as the 2×2 part of the layer transform: CSS `matrix(a, b, c, d, 0, 0)`. */
  matrix?: readonly [number, number, number, number]
}

type FigmaShapeProps = FigmaShapePlacement & {
  /** Figma size of the reference box (e.g. a photo): position and size are percentages of it. */
  refWidth: number
  refHeight: number
  className?: string
}

/**
 * Places a `<Shape>` from its Figma geometry, scaling with the reference box. Must be inside a `@container` as wide
 * as the box. Uses pre-blurred blob scales (`blobImage`) instead of a live CSS `blur()` filter.
 */
function FigmaShape({ variant, x, y, w, h, matrix, refWidth, refHeight, className }: FigmaShapeProps) {
  const master = FIGMA_SHAPE_MASTER_SIZE[variant]
  const looper = variant === "looper"
  const bleed = master ? FIGMA_SHAPE_BLEED : 0
  const width = w + 2 * bleed
  const height = h + 2 * bleed

  return (
    <Shape
      variant={variant}
      src={looper ? undefined : blobImage(variant, Math.sqrt(w * h))}
      className={className}
      style={{
        left: `${(x / refWidth) * 100}%`,
        top: `${(y / refHeight) * 100}%`,
        width: `${(width / refWidth) * 100}%`,
        height: "auto",
        aspectRatio: `${width} / ${height}`,
        transform: `translate(-50%, -50%)${matrix ? ` matrix(${matrix.join(", ")}, 0, 0)` : ""}`,
      }}
    />
  )
}

export type PhotoShapesLayout = { width: number; height: number; shapes: FigmaShapePlacement[] }

/** Static shapes Figma draws over a photo, laid out on the photo's mobile and desktop frames. */
export function PhotoShapes({ mobile, desktop }: { mobile: PhotoShapesLayout; desktop: PhotoShapesLayout }) {
  return (
    <div aria-hidden className="@container pointer-events-none absolute inset-0 z-10">
      {(["mobile", "desktop"] as const).map((layout) => {
        const { width, height, shapes } = layout === "mobile" ? mobile : desktop
        return shapes.map((shape) => (
          <FigmaShape
            key={`${layout}-${shape.variant}-${shape.x}-${shape.y}`}
            {...shape}
            refWidth={width}
            refHeight={height}
            className={layout === "mobile" ? "md:hidden" : "max-md:hidden"}
          />
        ))
      })}
    </div>
  )
}
