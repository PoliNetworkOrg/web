// Temporary: the site's config with a Vite cache of its own, to run the local build of @polinetwork/glass on another
// port next to the usual dev server. Delete when done.
import type { ConfigEnv } from "vite-plus"
import base from "./vite.config"

export default (env: ConfigEnv) => {
  const config = (base as (env: ConfigEnv) => Record<string, unknown>)(env)
  return { ...config, cacheDir: "node_modules/.vite-glass-fix", server: { port: 3003 } }
}
