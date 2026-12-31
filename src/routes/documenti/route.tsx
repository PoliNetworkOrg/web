import { createFileRoute, Outlet, useMatch } from "@tanstack/react-router"
import { DocumentsCatalog } from "@/components/documents/documents-catalog"
import { fetchDocumentCatalog } from "@/queries/functions"

/**
 * The list of documents, under /documenti and under every document's viewer, which opens as a dialog over it. Drawn
 * here, once for both, it stays mounted while a document opens and closes: it doesn't animate in again, lose its
 * scroll position or change under the dialog.
 */
export const Route = createFileRoute("/documenti")({
  // Uploaded from the admin dashboard: read from the backend at request time, like /progetti
  loader: () => fetchDocumentCatalog(),
  // A preloaded list opens at once and is asked for again behind it: one that found the backend down doesn't stay
  preloadStaleTime: 0,
  component: DocumentsLayout,
})

function DocumentsLayout() {
  const { categories, backendUnavailable } = Route.useLoaderData()
  const viewer = useMatch({ from: "/documenti/view/$slug", shouldThrow: false })
  // A document the backend couldn't be asked about: its own page says so, in place of the list
  if (viewer?.loaderData && !viewer.loaderData.document) return <Outlet />
  return (
    <>
      <DocumentsCatalog categories={categories} backendUnavailable={backendUnavailable} />
      <Outlet />
    </>
  )
}
