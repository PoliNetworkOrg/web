import { z } from "zod"

const httpUrl = z.url().refine((url) => /^https?:\/\//i.test(url))

const extraLinksSchema = z.array(
  z.object({
    platform: z.string(),
    label: z.string().trim().min(1),
    url: httpUrl,
  })
)

export type ExtraLink = z.infer<typeof extraLinksSchema>[number]

const PLATFORM_NAMES: Record<string, string> = {
  website: "Web",
  facebook: "Facebook",
  instagram: "Instagram",
  tiktok: "TikTok",
  x: "X",
  youtube: "Youtube",
  telegram: "Telegram",
  linkedin: "LinkedIn",
  spotify: "Spotify",
  twitch: "Twitch",
  other: "Link",
}

/** Own keys only: a platform named like an `Object` property ("constructor") is unknown, not that property */
function platformName(platform: string) {
  return (Object.hasOwn(PLATFORM_NAMES, platform) && PLATFORM_NAMES[platform]) || "Link"
}

/**
 * Validates the additive `extraLinks` field of an association. Returns `undefined` when it is absent
 * (older backend) or when any entry is malformed, so the caller falls back to the legacy `links`
 * instead of failing the whole listing.
 */
export function parseExtraLinks(value: unknown): ExtraLink[] | undefined {
  if (value === undefined || value === null) return undefined
  const result = extraLinksSchema.safeParse(value)
  if (!result.success) {
    console.error("Ignoring invalid association extraLinks", result.error.message)
    return undefined
  }
  return result.data
}

/**
 * The accessible name and tooltip distinguish links that share an icon. A label that only repeats the platform, by its
 * key or its name (links imported from the old listing are labelled "website", "telegram"…), reads as the platform.
 */
export function extraLinkName({ platform, label }: ExtraLink) {
  const name = platformName(platform)
  const plain = label.trim().toLowerCase()
  return plain === name.toLowerCase() || plain === platform.toLowerCase() ? name : `${name}: ${label}`
}

export function isHttpUrl(value: string) {
  return /^https?:\/\//i.test(value)
}
