import { isIP } from "node:net"
import { getRequestHeader } from "@tanstack/react-start/server"

const HOUR = 60 * 60 * 1000

/**
 * Problem reports one client may send in an hour. Many students share an address on the campus network, so this leaves
 * room for several of them. The backend also caps reports at 30 an hour for the whole site: the accepted reports of one
 * client take at most a third of that.
 */
export const PROBLEM_REPORTS_PER_HOUR = 10
/** Accepted link reports from one client in an hour. Generous, for the same shared addresses. */
export const LINK_REPORTS_PER_HOUR = 20
/**
 * Link reports one client may send in an hour, those that fail included. The backend has no cap of its own for these and
 * keeps a record of every call, even of the reports it rejects. High enough that retrying during an outage is no problem.
 */
export const LINK_REPORT_SENDS_PER_HOUR = 100
/** The most clients counted at once. Past it the oldest count is dropped, so memory stays bounded. */
export const MAX_CLIENTS = 10_000

/** Gives a slot back, for a report that was not accepted. Calling it again does nothing. */
export type GiveBack = () => void

export type RateLimiter = {
  /**
   * Takes a slot for one request from `client`, before it is sent, so that requests sent together cannot exceed the
   * limit. Returns how to give the slot back, or null when the client has used up its allowance for the current window.
   * Slots given back still count towards `maxTaken`.
   */
  take(client: string): GiveBack | null
  /** How many clients are counted right now */
  readonly size: number
}

/**
 * A fixed-window counter per client, kept in memory: the site runs as a single server, and a restart forgetting the
 * counts is acceptable. A client's window starts with its first request. Expired counts are deleted on every call,
 * as the privacy policy says counts are kept for an hour.
 */
export function createRateLimiter({
  limit,
  maxTaken = Number.POSITIVE_INFINITY,
  windowMs,
  maxClients = MAX_CLIENTS,
  now = Date.now,
}: {
  limit: number
  maxTaken?: number
  windowMs: number
  maxClients?: number
  now?: () => number
}): RateLimiter {
  // In the order the windows started, oldest first: a client is inserted again when its window restarts
  const windows = new Map<string, { start: number; count: number; taken: number }>()
  return {
    take(client) {
      const time = now()
      for (const [key, window] of windows) {
        if (time - window.start < windowMs) break
        windows.delete(key)
      }
      let window = windows.get(client)
      if (!window) {
        if (windows.size >= maxClients) windows.delete(windows.keys().next().value as string)
        window = { start: time, count: 0, taken: 0 }
        windows.set(client, window)
      }
      if (window.count >= limit || window.taken >= maxTaken) return null
      window.count++
      window.taken++
      // The slot belongs to this window: if it has expired or been dropped by then, the client's next one is left alone
      let source: typeof window | null = window
      return () => {
        if (source) source.count--
        source = null
      }
    },
    get size() {
      return windows.size
    },
  }
}

/**
 * Who is asking, from the address Cloudflare puts in `CF-Connecting-IP`. Cloudflare overwrites that header on every
 * request; `X-Forwarded-For` and the socket address are not the visitor's here, so they are never used. An IPv6 address
 * counts by its /64, which one subscriber usually holds whole. Without a usable address, every such request shares one
 * count.
 */
export function clientKey(address: string | null | undefined): string {
  const ip = address?.trim() ?? ""
  const version = isIP(ip)
  if (version === 4) return ip
  if (version === 6) return ipv6Prefix(ip)
  return "unknown"
}

function ipv6Prefix(ip: string) {
  const [head = "", tail] = ip.toLowerCase().split("::")
  const left = head ? head.split(":") : []
  const right = tail ? tail.split(":") : []
  // A trailing IPv4 part (`::ffff:192.0.2.1`) takes the room of two groups
  const width = (groups: string[]) => groups.reduce((sum, group) => sum + (group.includes(".") ? 2 : 1), 0)
  const groups = (
    tail === undefined ? left : [...left, ...Array(8 - width(left) - width(right)).fill("0"), ...right]
  ).map((group) => (group.includes(".") ? group : Number.parseInt(group, 16).toString(16)))
  // An IPv4 address written as IPv6 is that IPv4 address
  const mapped = /^0:0:0:0:0:ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(groups.join(":"))
  if (mapped?.[1]) return mapped[1]
  return `${groups.slice(0, 4).join(":")}::/64`
}

const problemReports = createRateLimiter({ limit: PROBLEM_REPORTS_PER_HOUR, windowMs: HOUR })
const linkReports = createRateLimiter({
  limit: LINK_REPORTS_PER_HOUR,
  maxTaken: LINK_REPORT_SENDS_PER_HOUR,
  windowMs: HOUR,
})

const currentClient = () => clientKey(getRequestHeader("cf-connecting-ip"))

/** A slot for a problem report from the client of the current request: null when it has sent too many this hour */
export const takeProblemReport = () => problemReports.take(currentClient())

/** A slot for a link report from the client of the current request: null when it has sent too many this hour */
export const takeLinkReport = () => linkReports.take(currentClient())
