import type { CSSProperties } from "react"
import bigBlue from "@/assets/shapes/big-blue.webp?img"
import bigTeal from "@/assets/shapes/big-teal.webp?img"
import looper from "@/assets/shapes/looper.svg?img"
import looperDark from "@/assets/shapes/looper-dark.svg?img"
import smallBlue from "@/assets/shapes/small-blue.webp?img"
import { Image, type StaticImage } from "@/components/image"
import { cn } from "@/lib/utils"

/**
 * The blobs are rasterized from the Figma SVGs (a path with a 50px gaussian
 * blur): Firefox re-runs the blur every time an SVG image is drawn at a new
 * scale, which made animating them unbearably slow. Being so blurry, a small
 * bitmap upscaled looks the same.
 */
const SOURCES = {
  "big-blue": bigBlue,
  "big-teal": bigTeal,
  "small-blue": smallBlue,
}

export type BlobVariant = keyof typeof SOURCES
export type ShapeVariant = BlobVariant | "looper"

export type ShapeProps = {
  variant: ShapeVariant
  /** Another rendering of the same shape, e.g. a blurrier one (see `@/components/background/blobs`) */
  src?: StaticImage
  className?: string
  style?: CSSProperties
}

/** The theme color each blob is painted in, the variable Figma fills it with */
const TINTS = {
  "big-blue": { id: "blue", color: "--color-blue-primary-blur" },
  "small-blue": { id: "blue", color: "--color-blue-primary-blur" },
  "big-teal": { id: "teal", color: "--color-blue-tertiary-blur" },
} as const satisfies Record<BlobVariant, { id: string; color: string }>

/** A stronger tint for the blobs a card shows on hover: the page's one hardly stands out on a dark card */
const HOVER_TINT = { id: "hover", color: "--shape-hover-color" }

/** The blobs' images are drawn at Figma's 40% opacity, which the theme colors already include */
const IMAGE_OPACITY = 0.4

/**
 * The SVG filters the dark theme recolors the blobs with (see background.css): each paints the image's shape in
 * its theme color. Rendered once per page, they read the colors from the theme, so they follow it.
 */
export function ShapeTints() {
  const tints = [...new Map([...Object.values(TINTS), HOVER_TINT].map((tint) => [tint.id, tint])).values()]
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <defs>
        {tints.map(({ id, color }) => (
          <filter key={id} id={`shape-tint-${id}`} colorInterpolationFilters="sRGB">
            {/* Back to full opacity before the color is applied: scaling up its faint result left visible bands */}
            <feComponentTransfer in="SourceAlpha" result="shape">
              <feFuncA type="linear" slope={1 / IMAGE_OPACITY} />
            </feComponentTransfer>
            <feFlood style={{ floodColor: `var(${color})` }} />
            <feComposite in2="shape" operator="in" />
          </filter>
        ))}
      </defs>
    </svg>
  )
}

/**
 * Adds the theme's tint to a blob's filter: the tints are only set in the dark theme, and an unset `var()` with an
 * empty fallback drops out, leaving the light theme's images without a filter.
 */
const withTint = (variant: BlobVariant, style?: CSSProperties): CSSProperties => ({
  ...style,
  filter: `${style?.filter ?? ""} var(--shape-tint-${TINTS[variant].id},)`.trim(),
})

/**
 * Static decorative shape. The page background is composed in
 * `@/components/background`, this is for decorations inside components.
 *
 * The blobs are one image recolored by the theme. The looper has an SVG for each theme, as Figma's dark one also fades
 * the ends of its lines: CSS shows the right one, since the server doesn't know the theme.
 */
export const Shape: React.FC<ShapeProps> = ({ variant, src, className, style }) => {
  if (variant !== "looper")
    return <ShapeImage src={src ?? SOURCES[variant]} className={className} style={withTint(variant, style)} />
  return (
    <>
      <ShapeImage src={looper} className={cn(className, "dark:hidden")} style={style} />
      <ShapeImage src={looperDark} className={cn(className, "not-dark:hidden")} style={style} />
    </>
  )
}

function ShapeImage({ src, className, style }: { src: StaticImage; className?: string; style?: CSSProperties }) {
  return (
    <Image
      src={src}
      // the same few tiny images are reused everywhere: lazy loading them only delays the first paint
      loading="eager"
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
const FIGMA_SHAPE_BLUR = 50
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
 * as the box.
 *
 * Resizing an instance in Figma doesn't scale its blur, while scaling the image does: shapes smaller than their
 * master get the missing blur from a CSS filter (Gaussian blurs add up in quadrature).
 */
function FigmaShape({ variant, x, y, w, h, matrix, refWidth, refHeight, className }: FigmaShapeProps) {
  const master = FIGMA_SHAPE_MASTER_SIZE[variant]
  const ratio = master ? w / master : 1
  const bleed = master ? FIGMA_SHAPE_BLEED * ratio : 0
  const width = w + 2 * bleed
  const height = h + 2 * bleed
  const missingBlur = master ? FIGMA_SHAPE_BLUR * Math.sqrt(Math.max(0, 1 - ratio ** 2)) : 0

  return (
    <Shape
      variant={variant}
      className={className}
      style={{
        left: `${(x / refWidth) * 100}%`,
        top: `${(y / refHeight) * 100}%`,
        width: `${(width / refWidth) * 100}%`,
        height: "auto",
        aspectRatio: `${width} / ${height}`,
        transform: `translate(-50%, -50%)${matrix ? ` matrix(${matrix.join(", ")}, 0, 0)` : ""}`,
        filter: missingBlur > 0.5 ? `blur(${((missingBlur / refWidth) * 100).toFixed(3)}cqw)` : undefined,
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
