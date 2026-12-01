import { type CSSProperties, useEffect, useRef } from "react"
import line from "@/assets/shapes/looper-line.webp?img"
import { cn } from "@/lib/utils"

/**
 * Static version of `assets/shapes/looper.svg`, drawn on a canvas.
 *
 * The original is 19 copies of the same curve, each rotated 6° more than the
 * previous one around its own pivot. Here the same rasterized curve is drawn
 * 19 times, each with its own rotation and opacity, in one canvas.
 */
const PIVOTS = [
  [814, 799],
  [811, 785],
  [808, 771],
  [805, 757],
  [801, 744],
  [797, 731],
  [792, 718],
  [787, 706],
  [782, 694],
  [776, 682],
  [770, 671],
  [764, 660],
  [757, 650],
  [750, 639],
  [743, 630],
  [735, 620],
  [728, 610],
  [719, 601],
  [710, 592],
] as const

const LAST = PIVOTS.length - 1

/** Size of the original SVG and box of `looper-line.webp` (the curve plus its stroke) in it */
const VIEW = { width: 1610, height: 1562 }
const LINE = { x: 425, y: -3, width: 254, height: 1520 }

export const LOOPER_ASPECT = VIEW.height / VIEW.width

/** Pixel ratio cap: the loopers are huge, a canvas at 3x would cost a lot of memory for hairlines */
const MAX_DPR = 2

/** Rotation of the line `i` */
const lineAngle = (i: number) => (i - LAST) * 6

export function Looper({ className, style }: { className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const image = new Image()
    let loaded = false

    const draw = () => {
      const ctx = canvas.getContext("2d")
      if (!ctx || !loaded) return
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      const width = Math.max(1, Math.round(canvas.clientWidth * ratio))
      const height = Math.max(1, Math.round(canvas.clientHeight * ratio))
      canvas.width = width
      canvas.height = height
      // Work in the coordinates of the original SVG
      const scale = width / VIEW.width
      ctx.setTransform(scale, 0, 0, height / VIEW.height, 0, 0)
      for (const [i, [x, y]] of PIVOTS.entries()) {
        ctx.save()
        ctx.globalAlpha = (i + 1) / PIVOTS.length
        ctx.translate(x, y)
        ctx.rotate((lineAngle(i) * Math.PI) / 180)
        ctx.translate(-x, -y)
        ctx.drawImage(image, LINE.x, LINE.y, LINE.width, LINE.height)
        ctx.restore()
      }
    }

    image.onload = () => {
      loaded = true
      draw()
    }
    image.src = line.src
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    return () => {
      observer.disconnect()
      image.onload = null
    }
  }, [])

  return <canvas ref={ref} aria-hidden className={cn("block", className)} style={style} />
}
