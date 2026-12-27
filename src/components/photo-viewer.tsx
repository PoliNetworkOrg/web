import { type CSSProperties, useCallback, useEffect, useLayoutEffect, useRef } from "react"
import { FiX } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { Image, type StaticImage } from "@/components/image"
import { RailButton, RailControls } from "@/components/rail-controls"
import { EASE_MOVE, MOVE_MS, useReducedMotion } from "@/utils/motion"
import { coverPose } from "@/utils/photo-flight"
import { type RailFrame, useRail } from "@/utils/rail"

export type ViewedPhoto = {
  image: StaticImage
  /** What it shows, which is also written under it */
  alt: string
  /** The `object-position` of its thumbnail, when it isn't the middle */
  position?: string
}

/** Dragged down by this much, in px, or faster than this, in px/ms, a photo is put back */
const DISMISS_DISTANCE = 90
const DISMISS_SPEED = 0.5

/**
 * A photo as large as the screen, over the page. It grows out of its thumbnail and goes back into it: the one it came
 * from or, after a few swipes, the one it has got to. Escape, a tap beside the photo, a swipe down and the back gesture
 * of the phone close it too.
 */
export function PhotoViewer({
  label,
  photos,
  start,
  thumbnail,
  onMove,
  onClose,
}: {
  label: string
  photos: readonly ViewedPhoto[]
  start: number
  /** The image a photo is shown with in the page */
  thumbnail: (photo: number) => HTMLElement | null
  onMove: (photo: number) => void
  onClose: () => void
}) {
  const t = useTranslations("common.actions")
  const reduceMotion = useReducedMotion()
  const dialog = useRef<HTMLDialogElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const fill = useRef<HTMLSpanElement>(null)
  const closing = useRef(false)

  const { index, last, goBy } = useRail({
    scroller,
    list,
    glide: 0.12,
    first: start,
    onFrame: ({ progress }: RailFrame) => {
      if (fill.current) fill.current.style.transform = `translateX(${((progress + 1) / photos.length - 1) * 100}%)`
    },
  })

  const picture = useCallback(
    (photo: number) => list.current?.children[photo]?.querySelector<HTMLElement>("img") ?? null,
    []
  )

  /** Moves the photo from its thumbnail to its place, or back from wherever it is */
  const fly = useCallback(
    (photo: number, direction: "in" | "out") => {
      const large = picture(photo)
      const small = thumbnail(photo)
      if (!large || reduceMotion) return
      // Where it is now, mid-flight or half dragged away
      const { transform, clipPath } = getComputedStyle(large)
      for (const animation of large.getAnimations()) animation.cancel()
      large.style.transform = ""
      const from = small?.getBoundingClientRect()
      const seen = from && from.right > 0 && from.left < innerWidth && from.bottom > 0 && from.top < innerHeight
      const pose = seen
        ? coverPose(from, large.getBoundingClientRect(), photos[photo]?.position)
        : { transform: "scale(0.94)", clipPath: "inset(0px)", opacity: 0 }
      const place = { transform: "none", clipPath: "inset(0px round 20px)" }
      return large.animate(direction === "in" ? [pose, place] : [{ transform, clipPath }, pose], {
        duration: direction === "in" ? MOVE_MS : MOVE_MS * 0.8,
        easing: EASE_MOVE,
        fill: direction === "in" ? "none" : "forwards",
      })
    },
    [picture, photos, reduceMotion, thumbnail]
  )

  useLayoutEffect(() => {
    const el = dialog.current
    if (!el || el.open) return
    el.showModal()
    el.focus()
    // The row opens on this photo once it is measured: put it there already, for the flight to start from it
    if (scroller.current) scroller.current.scrollLeft = start * scroller.current.clientWidth
    fly(start, "in")
  }, [fly, start])

  // While a photo is out, its place in the page is empty
  useEffect(() => {
    onMove(index)
    const small = thumbnail(index)
    if (!small || reduceMotion) return
    small.style.visibility = "hidden"
    return () => {
      small.style.visibility = ""
    }
  }, [index, onMove, reduceMotion, thumbnail])

  const close = useCallback(() => {
    if (closing.current) return
    closing.current = true
    const flight = fly(index, "out")
    dialog.current?.setAttribute("data-closing", "")
    const end = () => {
      dialog.current?.close()
      const small = thumbnail(index)
      if (small) {
        small.style.visibility = ""
        small.focus({ preventScroll: true })
      }
      onClose()
    }
    if (flight) flight.finished.then(end, end)
    else end()
  }, [fly, index, onClose, thumbnail])

  // A finger moving down takes the photo along
  const pull = useRef<{ x: number; y: number; time: number; moving: boolean } | null>(null)
  const pulled = (distance: number) => {
    const large = picture(index)
    if (large)
      large.style.transform = distance ? `translateY(${distance}px) scale(${1 - Math.min(distance, 400) / 2000})` : ""
    dialog.current?.style.setProperty("--viewer-veil", String(1 - Math.min(distance, 300) / 500))
  }
  const release = (distance: number, speed: number) => {
    if (distance > DISMISS_DISTANCE || (distance > 20 && speed > DISMISS_SPEED)) return close()
    const from = picture(index)?.style.transform
    pulled(0)
    if (from)
      picture(index)?.animate([{ transform: from }, { transform: "none" }], { duration: MOVE_MS, easing: EASE_MOVE })
  }

  return (
    <dialog
      ref={dialog}
      aria-label={label}
      tabIndex={-1}
      className="photo-viewer"
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
        event.preventDefault()
        goBy(event.key === "ArrowRight" ? 1 : -1)
      }}
    >
      <div aria-hidden className="photo-viewer-veil" />
      <div
        ref={scroller}
        className="photo-viewer-scroller"
        onPointerDown={(event) => {
          if (event.pointerType === "touch" && event.isPrimary)
            pull.current = { x: event.clientX, y: event.clientY, time: event.timeStamp, moving: false }
        }}
        onPointerMove={(event) => {
          const start = pull.current
          if (!start || !event.isPrimary) return
          const down = event.clientY - start.y
          if (!start.moving && (down < 8 || down < Math.abs(event.clientX - start.x))) return
          start.moving = true
          pulled(Math.max(0, down))
        }}
        onPointerUp={(event) => {
          const start = pull.current
          pull.current = null
          if (start?.moving)
            release(event.clientY - start.y, (event.clientY - start.y) / (event.timeStamp - start.time))
        }}
        onPointerCancel={() => {
          if (pull.current?.moving) release(0, 0)
          pull.current = null
        }}
      >
        <ul ref={list} className="photo-viewer-list">
          {photos.map(({ image, alt }, photo) => (
            <li
              key={alt}
              aria-hidden={photo !== index}
              onClick={(event) => {
                if (!(event.target instanceof HTMLImageElement)) close()
              }}
            >
              {/* The ones next to it are ready for a swipe */}
              {Math.abs(photo - index) <= 1 && (
                <figure style={{ "--photo-ratio": image.width / image.height } as CSSProperties}>
                  <Image
                    src={image}
                    alt={alt}
                    loading="eager"
                    draggable={false}
                    sizes="(min-width: 1200px) 1200px, 100vw"
                    // What the page already shows, until the large copy arrives
                    style={{ backgroundImage: `url("${thumbnailSource(thumbnail(photo))}")` }}
                  />
                  <figcaption aria-hidden>{alt}</figcaption>
                </figure>
              )}
            </li>
          ))}
        </ul>
      </div>
      <RailControls
        of="photos"
        fill={fill}
        start={(start + 1) / photos.length}
        index={index}
        last={last}
        onMove={goBy}
        className="photo-viewer-controls"
      />
      <div className="photo-viewer-close">
        <RailButton label={t("close")} onClick={close}>
          <FiX aria-hidden className="size-5" />
        </RailButton>
      </div>
    </dialog>
  )
}

const thumbnailSource = (thumbnail: HTMLElement | null) =>
  thumbnail?.querySelector("img")?.currentSrc || (thumbnail instanceof HTMLImageElement ? thumbnail.currentSrc : "")
