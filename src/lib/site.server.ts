import { env } from "@/env.server"

/**
 * Public origin of the site, for absolute URLs in metadata, the sitemap and robots.txt, which are rendered on each
 * request. `||`, not `??`: Docker builds skip env validation, which is what turns an empty value into `undefined`.
 */
export const SITE_URL = new URL(env.SITE_URL || "https://polinetwork.org")
