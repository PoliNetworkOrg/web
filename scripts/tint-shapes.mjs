// Writes the dark theme's blobs (src/assets/shapes/dark) from the light ones: the same shapes in the colors of the dark
// theme, ready to draw, as recoloring them in the browser with an SVG filter made every scroll slow. Run it after
// changing a blob or one of the colors below, then commit the images: `node scripts/tint-shapes.mjs`.
import { mkdir } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const SHAPES = fileURLToPath(new URL("../src/assets/shapes/", import.meta.url))

/** Tailwind's blue-600, which every dark blob is painted in (see `--figma-*-blur` in src/styles/figma.css) */
const BLUE = { r: 21, g: 93, b: 251 }
/** The opacity of `--figma-blue-primary-blur` and `--figma-blue-tertiary-blur` in the dark theme */
const OPACITY = { "big-blue": 0.35, "small-blue": 0.35, "big-teal": 0.2 }
/** A stronger one for the blobs a card shows on hover: the page's hardly stands out on a dark card */
const HOVER_OPACITY = 0.42
/** Softens the edge of the hover blob, which the stronger color would draw as an outline; in px of the 256px image */
const HOVER_BLUR = 12
/** The light images are drawn at Figma's 40% opacity, which the colors above already include */
const LIGHT_OPACITY = 0.4

const SCALES = ["025", "035", "05", "07", "", "14"]

async function tint(source, target, opacity, blur) {
  // Only the shape is blurred: with a single color all over, the image compresses to half the size
  const shape = sharp(source).ensureAlpha().extractChannel("alpha")
  if (blur) shape.blur(blur)
  const { data: alpha, info } = await shape.raw().toBuffer({ resolveWithObject: true })
  const data = Buffer.alloc(info.width * info.height * 4)
  for (let i = 0; i < info.width * info.height; i++) {
    const a = Math.min(255, Math.round((alpha[i * info.channels] / LIGHT_OPACITY) * opacity))
    data.set([BLUE.r, BLUE.g, BLUE.b, a], i * 4)
  }
  await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .webp({ quality: 90, alphaQuality: 100, effort: 6 })
    .toFile(target)
}

await mkdir(`${SHAPES}dark`, { recursive: true })
for (const [name, opacity] of Object.entries(OPACITY)) {
  for (const scale of SCALES) {
    const file = scale ? `${name}-${scale}.webp` : `${name}.webp`
    await tint(scale ? `${SHAPES}blur/${file}` : `${SHAPES}${file}`, `${SHAPES}dark/${file}`, opacity)
  }
}
await tint(`${SHAPES}big-teal.webp`, `${SHAPES}dark/hover-teal.webp`, HOVER_OPACITY, HOVER_BLUR)
