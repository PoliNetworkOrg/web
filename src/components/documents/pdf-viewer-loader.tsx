import { ClientOnly, useCanGoBack, useNavigate, useRouter } from "@tanstack/react-router"
import { Dialog as DialogPrimitive } from "radix-ui"
import { lazy, Suspense, useEffect } from "react"
import { useTranslations } from "use-intl"
import { holdBackgroundMotion } from "@/components/background/animate"
import type { DocumentItem } from "./types"

// PDF.js needs the browser: the viewer is neither rendered on the server nor part of the page's first script
const PdfViewer = lazy(() => import("./pdf-viewer"))

/**
 * The viewer, in a dialog over the page behind it, blurred. Closing it goes back where the visitor came from (the list,
 * or the page that linked an unlisted document), or to the list when the document was opened directly.
 */
export function PdfViewerDialog({ document }: { document: DocumentItem }) {
  const t = useTranslations("documenti")
  const router = useRouter()
  const navigate = useNavigate()
  const canGoBack = useCanGoBack()
  // The dialog blurs the whole page behind it: a background that keeps moving would be blurred again on every frame
  useEffect(() => holdBackgroundMotion(), [])
  const close = () => (canGoBack ? router.history.back() : navigate({ to: "/documenti", resetScroll: false }))
  const loading = (
    <div className="grid flex-1 place-items-center">
      <DialogPrimitive.Title className="sr-only">{document.title}</DialogPrimitive.Title>
      <output className="typo-body-large">{t("viewer.loading")}</output>
    </div>
  )
  return (
    <DialogPrimitive.Root open onOpenChange={(open) => !open && close()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 animate-popover bg-slate-900/15 backdrop-blur-md [--enter-offset:0px] [--enter-scale:1] [--exit-offset:0px] [--exit-scale:1] dark:bg-black/40" />
        {/* The whole screen but an even margin on every side: the page gets most of its height, the title its margin.
            Its corners are concentric with what sits in them, 9px in (its border and the viewer's padding): the round
            buttons, half as tall as they are, and the page's area, as round as they are */}
        <DialogPrimitive.Content
          aria-describedby={undefined}
          // Escape in the search field leaves the search, which handles it itself
          onEscapeKeyDown={(event) => {
            if (event.target instanceof HTMLInputElement && event.target.type === "search") event.preventDefault()
          }}
          className="fixed inset-2 z-50 flex animate-popover flex-col overflow-hidden rounded-[calc(var(--pdf-control-radius)+9px)] border border-white/60 bg-background-blur shadow-xl outline-none backdrop-blur-2xl [--pdf-control-radius:20px] sm:inset-4 motion-safe:[--enter-offset:8px] motion-safe:[--exit-offset:4px] sm:[--pdf-control-radius:18px]"
        >
          <ClientOnly fallback={loading}>
            <Suspense fallback={loading}>
              <PdfViewer key={`${document.slug}:${document.version ?? ""}`} document={document} />
            </Suspense>
          </ClientOnly>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
