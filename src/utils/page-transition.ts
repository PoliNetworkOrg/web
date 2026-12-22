import type { AnyRouter, ParsedLocation } from "@tanstack/react-router"

/**
 * What a change of page looks like (the drawing is in `styles/page-transition.css`): the page on screen dissolves into
 * the next one, without an empty moment in between, and the title that was pressed travels to the top of the page it
 * opens. The browser does it with a view transition; where it can't, or with reduced motion, the page just changes.
 */

const REDUCE = "(prefers-reduced-motion: reduce)"
/** A dialog over the page behind it, with an opening of its own */
const DIALOG = "/documenti/view/"
const SHARED_NAME = "shared-title"

type ViewTransitionOptions = Exclude<AnyRouter["options"]["defaultViewTransition"], boolean | undefined>
type Place = Pick<ParsedLocation, "pathname"> & { state?: { __TSR_index?: number } }

/** Whether a navigation returns: through the history, or to a page that contains the one being left */
export function isReturn(from: Place, to: Place) {
  if ((to.state?.__TSR_index ?? 0) < (from.state?.__TSR_index ?? 0)) return true
  return to.pathname !== "/" && from.pathname.startsWith(`${to.pathname.replace(/\/$/, "")}/`)
}

/** The page whose title both pages show, until the next page has said where */
let awaited: string | null = null

/** Every place that shows a page's title, itself or a card that leads to it, says so with `data-title-of` */
const titles = (page: string) => document.querySelectorAll<HTMLElement>(`[data-title-of="${CSS.escape(page)}"]`)
const visible = (element: Element) => element.getClientRects().length > 0

function share(pages: string[]) {
  awaited = null
  for (const element of document.querySelectorAll<HTMLElement>("[data-title-of]")) element.style.viewTransitionName = ""
  for (const page of pages) {
    // A grid and the deck that stands in for it on phones are both in the page: the one that shows counts
    const title = Array.from(titles(page)).find(visible)
    if (!title) continue
    title.style.viewTransitionName = SHARED_NAME
    awaited = page
    return
  }
}

/**
 * Marks an element as the title of `page`, on the page itself and on the cards that lead to it: spread it on both, and
 * the title travels between them.
 */
export function titleOf(page: string) {
  return {
    "data-title-of": page,
    ref: (element: HTMLElement | null) => {
      if (!element || awaited !== page || !visible(element)) return
      element.style.viewTransitionName = SHARED_NAME
      awaited = null
    },
  }
}

export const pageTransition: ViewTransitionOptions = {
  types: ({ fromLocation: from, toLocation: to, pathChanged }) => {
    if (!from || !pathChanged || matchMedia(REDUCE).matches) return false
    if (from.pathname.startsWith(DIALOG) || to.pathname.startsWith(DIALOG)) return false
    share([to.pathname, from.pathname])
    return [isReturn(from, to) ? "return" : "advance"]
  },
}

/** Tells the styles which way a navigation goes, before the next page is there */
export function markDirection({ fromLocation: from, toLocation: to }: { fromLocation?: Place; toLocation: Place }) {
  if (from) document.documentElement.dataset.navigation = isReturn(from, to) ? "return" : "advance"
}

/**
 * While the pictures of the two pages are on screen the browser gives every press to `<html>`. Nobody waits for an
 * animation to click: a press ends it, and goes to what lies under the pointer.
 */
export function pressThroughTransitions() {
  let pressed = false
  const { documentElement: root } = document
  addEventListener(
    "pointerdown",
    (event) => {
      const covering = event.target === root ? document.activeViewTransition : null
      covering?.skipTransition()
      pressed = Boolean(covering)
    },
    true
  )
  addEventListener("click", (event) => {
    if (!pressed || event.target !== root) return
    pressed = false
    const { clientX, clientY, ctrlKey, metaKey, shiftKey } = event
    document
      .elementFromPoint(clientX, clientY)
      ?.dispatchEvent(
        new MouseEvent("click", { bubbles: true, cancelable: true, clientX, clientY, ctrlKey, metaKey, shiftKey })
      )
  })
}
