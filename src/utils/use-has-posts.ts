import { useMatch } from "@tanstack/react-router"

/** Whether the blog has a published post, as the root route found it */
export function useHasPosts() {
  return useMatch({ from: "__root__", select: (match) => match.loaderData?.hasPosts ?? false })
}
