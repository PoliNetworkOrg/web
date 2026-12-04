import { createFileRoute, redirect } from "@tanstack/react-router"

/**
 * A short address for the users' rules, as the groups and the bots link them: it opens the rules' PDF itself, not the
 * documents page. Temporary, so it can point elsewhere later without browsers having kept the old target.
 */
export const Route = createFileRoute("/rules")({
  beforeLoad: () => {
    throw redirect({
      to: "/documenti/file/$slug",
      params: { slug: "regolamento-per-gli-utenti" },
      statusCode: 302,
    })
  },
})
