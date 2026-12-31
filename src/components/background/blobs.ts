import bigBlue from "@/assets/shapes/big-blue.webp?img"
import bigTeal from "@/assets/shapes/big-teal.webp?img"
import bigBlue05 from "@/assets/shapes/blur/big-blue-05.webp?img"
import bigBlue07 from "@/assets/shapes/blur/big-blue-07.webp?img"
import bigBlue14 from "@/assets/shapes/blur/big-blue-14.webp?img"
import bigBlue025 from "@/assets/shapes/blur/big-blue-025.webp?img"
import bigBlue035 from "@/assets/shapes/blur/big-blue-035.webp?img"
import bigTeal05 from "@/assets/shapes/blur/big-teal-05.webp?img"
import bigTeal07 from "@/assets/shapes/blur/big-teal-07.webp?img"
import bigTeal14 from "@/assets/shapes/blur/big-teal-14.webp?img"
import bigTeal025 from "@/assets/shapes/blur/big-teal-025.webp?img"
import bigTeal035 from "@/assets/shapes/blur/big-teal-035.webp?img"
import smallBlue05 from "@/assets/shapes/blur/small-blue-05.webp?img"
import smallBlue07 from "@/assets/shapes/blur/small-blue-07.webp?img"
import smallBlue14 from "@/assets/shapes/blur/small-blue-14.webp?img"
import smallBlue025 from "@/assets/shapes/blur/small-blue-025.webp?img"
import smallBlue035 from "@/assets/shapes/blur/small-blue-035.webp?img"
import darkBigBlue from "@/assets/shapes/dark/big-blue.webp?img"
import darkBigBlue05 from "@/assets/shapes/dark/big-blue-05.webp?img"
import darkBigBlue07 from "@/assets/shapes/dark/big-blue-07.webp?img"
import darkBigBlue14 from "@/assets/shapes/dark/big-blue-14.webp?img"
import darkBigBlue025 from "@/assets/shapes/dark/big-blue-025.webp?img"
import darkBigBlue035 from "@/assets/shapes/dark/big-blue-035.webp?img"
import darkBigTeal from "@/assets/shapes/dark/big-teal.webp?img"
import darkBigTeal05 from "@/assets/shapes/dark/big-teal-05.webp?img"
import darkBigTeal07 from "@/assets/shapes/dark/big-teal-07.webp?img"
import darkBigTeal14 from "@/assets/shapes/dark/big-teal-14.webp?img"
import darkBigTeal025 from "@/assets/shapes/dark/big-teal-025.webp?img"
import darkBigTeal035 from "@/assets/shapes/dark/big-teal-035.webp?img"
import darkSmallBlue from "@/assets/shapes/dark/small-blue.webp?img"
import darkSmallBlue05 from "@/assets/shapes/dark/small-blue-05.webp?img"
import darkSmallBlue07 from "@/assets/shapes/dark/small-blue-07.webp?img"
import darkSmallBlue14 from "@/assets/shapes/dark/small-blue-14.webp?img"
import darkSmallBlue025 from "@/assets/shapes/dark/small-blue-025.webp?img"
import darkSmallBlue035 from "@/assets/shapes/dark/small-blue-035.webp?img"
import smallBlue from "@/assets/shapes/small-blue.webp?img"
import type { StaticImage } from "@/components/image"
import type { BlobVariant } from "@/components/shapes"

/** Layer size of the blobs' master components in Figma, whose 50px blur bleeds 100px out of each side */
const BLOB_MASTER_SIZE: Record<BlobVariant, number> = {
  "big-blue": 1062.24,
  "big-teal": 974,
  "small-blue": 354.126,
}
export const BLOB_BLEED = 100

/** Sizes, relative to the master, the blobs are rendered at (`1` is the default image) */
const SCALES = [0.25, 0.35, 0.5, 0.7, 1, 1.4] as const
type BlobScale = (typeof SCALES)[number]

/** A light/dark pair of pre-tinted blob bitmaps, drawn directly with no runtime SVG or CSS filter */
export type ThemedBlob = { light: StaticImage; dark: StaticImage }

/**
 * Resizing an instance in Figma doesn't resize its blur: a blob drawn at half its master's size is twice as blurry,
 * relative to its size, as the master. These images are the masters rendered with the blur (and bleed) they get at
 * each size — and pre-tinted for the dark theme too — so scaling or switching theme never runs a CSS or SVG filter.
 */
const IMAGES: Record<BlobVariant, Record<BlobScale, ThemedBlob>> = {
  "big-blue": {
    0.25: { light: bigBlue025, dark: darkBigBlue025 },
    0.35: { light: bigBlue035, dark: darkBigBlue035 },
    0.5: { light: bigBlue05, dark: darkBigBlue05 },
    0.7: { light: bigBlue07, dark: darkBigBlue07 },
    1: { light: bigBlue, dark: darkBigBlue },
    1.4: { light: bigBlue14, dark: darkBigBlue14 },
  },
  "big-teal": {
    0.25: { light: bigTeal025, dark: darkBigTeal025 },
    0.35: { light: bigTeal035, dark: darkBigTeal035 },
    0.5: { light: bigTeal05, dark: darkBigTeal05 },
    0.7: { light: bigTeal07, dark: darkBigTeal07 },
    1: { light: bigTeal, dark: darkBigTeal },
    1.4: { light: bigTeal14, dark: darkBigTeal14 },
  },
  "small-blue": {
    0.25: { light: smallBlue025, dark: darkSmallBlue025 },
    0.35: { light: smallBlue035, dark: darkSmallBlue035 },
    0.5: { light: smallBlue05, dark: darkSmallBlue05 },
    0.7: { light: smallBlue07, dark: darkSmallBlue07 },
    1: { light: smallBlue, dark: darkSmallBlue },
    1.4: { light: smallBlue14, dark: darkSmallBlue14 },
  },
}

/** The light/dark images of a blob whose layer is `size` (in Figma px) wide: the pair rendered at the closest scale */
export function blobImage(variant: BlobVariant, size: number): ThemedBlob {
  const scale = size / BLOB_MASTER_SIZE[variant]
  const closest = SCALES.reduce((best, s) =>
    Math.abs(Math.log(s / scale)) < Math.abs(Math.log(best / scale)) ? s : best
  )
  return IMAGES[variant][closest]
}
