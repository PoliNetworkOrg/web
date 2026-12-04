import { createFileRoute, redirect } from "@tanstack/react-router"

/**
 * A short address for the rules, as the groups and the bots link them: it leads to the documents. Temporary, so it can
 * point elsewhere later without browsers having kept the old target.
 */
export const Route = createFileRoute("/rules")({
  beforeLoad: () => {
    throw redirect({ to: "/documenti", statusCode: 302 })
  },
})
