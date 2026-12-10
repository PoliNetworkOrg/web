import type { ApiOutput } from "@/types"

type Association = ApiOutput["web"]["associations"]["getAllAssociations"][number]
export type ExtraLink = NonNullable<Association["extraLinks"]>[number]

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
} satisfies Record<ExtraLink["platform"], string>

/** Own keys only: a platform named like an `Object` property ("constructor") is unknown, not that property */
function platformName(platform: string) {
  return (Object.hasOwn(PLATFORM_NAMES, platform) && PLATFORM_NAMES[platform]) || "Link"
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
