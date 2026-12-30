import type { ReactNode, RefObject } from "react"
import { FiArrowLeft, FiArrowRight } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { cn } from "@/lib/utils"

/**
 * Under both carousels: how far along the row is, on a line that fills like the ones of the site's timelines, and two
 * buttons, for whoever doesn't drag. The carousel moves `fill` itself, frame by frame.
 */
export function RailControls({
  of,
  fill,
  start,
  index,
  last,
  onMove,
  className,
}: {
  /** What the row is made of, which the buttons name */
  of: "cards" | "photos"
  fill: RefObject<HTMLSpanElement | null>
  /** The share of the line that is full before the carousel is measured */
  start: number
  index: number
  /** `null` until measured */
  last: number | null
  /** Moves by this many items: 1 or -1 */
  onMove: (items: number) => void
  className?: string
}) {
  const t = useTranslations(`common.carousel.${of}`)
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span aria-hidden className="mr-2 h-1 flex-1 overflow-hidden rounded-full bg-blue-primary/20">
        <span
          ref={fill}
          style={{ transform: `translateX(${(start - 1) * 100}%)` }}
          className="block h-full rounded-full bg-linear-to-r from-blue-secondary to-blue-primary"
        />
      </span>
      <RailButton label={t("previous")} disabled={index <= 0} onClick={() => onMove(-1)}>
        <FiArrowLeft aria-hidden className="nudge-left size-5" />
      </RailButton>
      <RailButton label={t("next")} disabled={last !== null && index >= last} onClick={() => onMove(1)}>
        <FiArrowRight aria-hidden className="nudge-right size-5" />
      </RailButton>
    </div>
  )
}

export function RailButton({
  label,
  disabled = false,
  onClick,
  children,
}: {
  label: string
  disabled?: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      // Not `disabled`: at the end of the row the button would drop the keyboard focus it has
      aria-disabled={disabled}
      onClick={disabled ? undefined : onClick}
      className="press-feedback hover:glass-glow grid size-10 shrink-0 place-items-center rounded-full border border-edge/70 bg-surface/60 text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-blue-secondary aria-disabled:pointer-events-none aria-disabled:text-text-secondary/50"
    >
      {children}
    </button>
  )
}
