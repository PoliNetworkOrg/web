import { createFileRoute, redirect } from "@tanstack/react-router"

/** The page's former address, now "Su di noi": the links already shared and indexed move to the new one for good */
export const Route = createFileRoute("/chi-siamo")({
  beforeLoad: () => {
    throw redirect({ to: "/su-di-noi", statusCode: 301 })
  },
})
