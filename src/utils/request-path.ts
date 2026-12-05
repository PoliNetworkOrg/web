/** The internal path used to render a 404 for a malformed URL. */
export const NOT_FOUND_PATH = "/_not-found"

/** `%2D` for `-`, `%41` for `A`…: characters a URL never needs to encode */
const NEEDLESSLY_ENCODED = /%(2D|2E|5F|7E|3[0-9]|4[1-9A-F]|5[0-9A]|6[1-9A-F]|7[0-9A])/i

/** Keep malformed addresses, such as `/no%69` and `/noi%20`, from matching otherwise valid pages. */
export function isWellFormedPathname(pathname: string) {
  if (NEEDLESSLY_ENCODED.test(pathname)) return false
  try {
    const decoded = decodeURI(pathname)
    // biome-ignore lint/suspicious/noControlCharactersInRegex: control characters are exactly what is refused
    return !/[\u0000-\u001f]/.test(decoded) && decoded.split("/").every((segment) => segment === segment.trim())
  } catch {
    return false
  }
}
