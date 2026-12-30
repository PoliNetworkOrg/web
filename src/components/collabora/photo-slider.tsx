import { useCallback, useMemo, useRef, useState } from "react"
import { useTranslations } from "use-intl"
import apematricoleBrindisi from "@/assets/images/collabora/apematricole-brindisi.jpg?img"
import apematricoleChiacchiere from "@/assets/images/collabora/apematricole-chiacchiere.jpg?img"
import apematricoleCoppie from "@/assets/images/collabora/apematricole-coppie.jpg?img"
import apematricoleGioco from "@/assets/images/collabora/apematricole-gioco.jpg?img"
import apematricoleStaff from "@/assets/images/collabora/apematricole-staff.jpg?img"
import assembleaApp from "@/assets/images/collabora/assemblea-app.jpg?img"
import assembleaApplausi from "@/assets/images/collabora/assemblea-applausi.jpg?img"
import assembleaCandidate from "@/assets/images/collabora/assemblea-candidate.jpg?img"
import assembleaCandidati from "@/assets/images/collabora/assemblea-candidati.jpg?img"
import assembleaEstrazione from "@/assets/images/collabora/assemblea-estrazione.jpg?img"
import assembleaGruppo from "@/assets/images/collabora/assemblea-gruppo.jpg?img"
import assembleaIntervento from "@/assets/images/collabora/assemblea-intervento.jpg?img"
import assembleaMicrofono from "@/assets/images/collabora/assemblea-microfono.jpg?img"
import assembleaPlatea from "@/assets/images/collabora/assemblea-platea.jpg?img"
import assembleaPresentazione from "@/assets/images/collabora/assemblea-presentazione.jpg?img"
import assembleaProgetto from "@/assets/images/collabora/assemblea-progetto.jpg?img"
import assembleaProposte from "@/assets/images/collabora/assemblea-proposte.jpg?img"
import assembleaPubblico from "@/assets/images/collabora/assemblea-pubblico.jpg?img"
import assembleaRelazione from "@/assets/images/collabora/assemblea-relazione.jpg?img"
import assembleaSaluto from "@/assets/images/collabora/assemblea-saluto.jpg?img"
import eventoBandiera from "@/assets/images/collabora/evento-bandiera.jpg?img"
import festivalTechLab from "@/assets/images/collabora/festival-tech-lab.jpg?img"
import festivalUniversitario from "@/assets/images/collabora/festival-universitario.jpg?img"
import openDay from "@/assets/images/collabora/open-day.jpg?img"
import openDayStaff from "@/assets/images/collabora/open-day-staff.jpg?img"
import pallavoloParco from "@/assets/images/collabora/pallavolo-parco.jpg?img"
import riunioneDirettivo from "@/assets/images/collabora/riunione-direttivo.jpg?img"
import riunioneProposte from "@/assets/images/collabora/riunione-proposte.jpg?img"
import standIscrizioni from "@/assets/images/collabora/stand-iscrizioni.jpg?img"
import standLavagna from "@/assets/images/collabora/stand-lavagna.jpg?img"
import standStaff from "@/assets/images/collabora/stand-staff.jpg?img"
import swissAiWeeks from "@/assets/images/collabora/swiss-ai-weeks.jpg?img"
import swissAiWeeksLavoro from "@/assets/images/collabora/swiss-ai-weeks-lavoro.jpg?img"
import swissAiWeeksTeam from "@/assets/images/collabora/swiss-ai-weeks-team.jpg?img"
import teamParco from "@/assets/images/collabora/team-parco.jpg?img"
import welcomeCornice from "@/assets/images/collabora/welcome-cornice.jpg?img"
import welcomeFest from "@/assets/images/collabora/welcome-fest.jpg?img"
import { Image, type StaticImage } from "@/components/image"
import { PhotoViewer } from "@/components/photo-viewer"
import { PhotoWall, type PhotoWallHandle } from "@/components/photo-wall"
import type { Messages } from "@/i18n/messages"

/**
 * `alt` is the photo's description in `collabora.photos.alt`; `position` keeps the faces in a portrait photo when the
 * 4:3 slide crops it
 */
type Photo = { image: StaticImage; alt: keyof Messages["collabora"]["photos"]["alt"]; position?: string }

// Shuffled on purpose: no two slides in a row (counting the loop back to the first) come from the same event
const photos: Photo[] = [
  { image: teamParco, alt: "teamParco" },
  { image: assembleaIntervento, alt: "assembleaIntervento" },
  { image: apematricoleGioco, alt: "apematricoleGioco" },
  { image: assembleaPresentazione, alt: "assembleaPresentazione" },
  { image: swissAiWeeks, alt: "swissAiWeeks" },
  { image: riunioneProposte, alt: "riunioneProposte" },
  { image: standStaff, alt: "standStaff" },
  { image: assembleaCandidati, alt: "assembleaCandidati" },
  { image: openDay, alt: "openDay" },
  { image: assembleaProgetto, alt: "assembleaProgetto" },
  { image: swissAiWeeksTeam, alt: "swissAiWeeksTeam" },
  { image: assembleaGruppo, alt: "assembleaGruppo", position: "50% 70%" },
  { image: apematricoleBrindisi, alt: "apematricoleBrindisi" },
  { image: riunioneDirettivo, alt: "riunioneDirettivo" },
  { image: festivalUniversitario, alt: "festivalUniversitario" },
  { image: assembleaPlatea, alt: "assembleaPlatea" },
  { image: pallavoloParco, alt: "pallavoloParco" },
  { image: assembleaMicrofono, alt: "assembleaMicrofono" },
  { image: standIscrizioni, alt: "standIscrizioni", position: "50% 30%" },
  { image: assembleaSaluto, alt: "assembleaSaluto" },
  { image: welcomeFest, alt: "welcomeFest" },
  { image: assembleaCandidate, alt: "assembleaCandidate" },
  { image: apematricoleCoppie, alt: "apematricoleCoppie" },
  { image: assembleaApp, alt: "assembleaApp" },
  { image: swissAiWeeksLavoro, alt: "swissAiWeeksLavoro" },
  { image: assembleaProposte, alt: "assembleaProposte" },
  { image: eventoBandiera, alt: "eventoBandiera" },
  { image: assembleaEstrazione, alt: "assembleaEstrazione" },
  { image: openDayStaff, alt: "openDayStaff" },
  { image: assembleaPubblico, alt: "assembleaPubblico" },
  { image: apematricoleStaff, alt: "apematricoleStaff" },
  { image: assembleaApplausi, alt: "assembleaApplausi" },
  { image: festivalTechLab, alt: "festivalTechLab" },
  { image: assembleaRelazione, alt: "assembleaRelazione" },
  { image: standLavagna, alt: "standLavagna" },
  { image: welcomeCornice, alt: "welcomeCornice" },
  { image: apematricoleChiacchiere, alt: "apematricoleChiacchiere" },
]

/**
 * How wide the wall draws its photos. Below 1024px the slide is 4:3, so a wider photo covers it at 1.125 times its
 * width: a 4:3, square or portrait one is drawn just as wide as the slide.
 */
const WIDE_SIZES = "(min-width: 1920px) 20vw, (min-width: 1024px) 29vw, (min-width: 640px) 63vw, 88vw"
const SIZES = "(min-width: 1920px) 20vw, (min-width: 1024px) 29vw, (min-width: 640px) 56vw, 78vw"

/** Photos of past events and collaborations, between the two invitations and the contacts: any of them opens large. */
export function PhotoSlider() {
  const t = useTranslations("collabora.photos")
  const wall = useRef<PhotoWallHandle>(null)
  const [open, setOpen] = useState<number | null>(null)
  const described = useMemo(() => photos.map((photo) => ({ ...photo, alt: t(`alt.${photo.alt}`) })), [t])
  const thumbnail = useCallback((photo: number) => wall.current?.element(photo) ?? null, [])
  // The wall behind goes along, so that closing the viewer finds the photo in its place
  const follow = useCallback((photo: number) => wall.current?.show(photo), [])
  const close = useCallback(() => setOpen(null), [])

  return (
    <section aria-label={t("label")}>
      <PhotoWall
        ref={wall}
        items={described}
        getKey={(photo) => photo.alt}
        render={({ image, alt, position }, { index, near, current }) => (
          <button
            type="button"
            aria-haspopup="dialog"
            tabIndex={current ? 0 : -1}
            onClick={() => setOpen(index)}
            className="group/photo relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden rounded-rectangles bg-blue-tertiary/30 outline-none focus-visible:ring-3 focus-visible:ring-blue-secondary lg:aspect-[3/2]"
          >
            <Image
              src={image}
              alt={alt}
              fill
              loading={near ? "eager" : "lazy"}
              sizes={image.width / image.height > 4 / 3 ? WIDE_SIZES : SIZES}
              className="object-cover transition-transform duration-(--motion-scene) ease-(--ease-ui-move) motion-safe:group-hover/photo:scale-104"
              style={position ? { objectPosition: position } : undefined}
            />
          </button>
        )}
      />
      {open !== null && (
        <PhotoViewer
          label={t("label")}
          photos={described}
          start={open}
          thumbnail={thumbnail}
          onMove={follow}
          onClose={close}
        />
      )}
    </section>
  )
}
