import apematricoleBrindisi from "@/assets/images/collabora/apematricole-brindisi.jpg?img"
import apematricoleGioco from "@/assets/images/collabora/apematricole-gioco.jpg?img"
import apematricoleStaff from "@/assets/images/collabora/apematricole-staff.jpg?img"
import assembleaCandidate from "@/assets/images/collabora/assemblea-candidate.jpg?img"
import assembleaCandidati from "@/assets/images/collabora/assemblea-candidati.jpg?img"
import assembleaEstrazione from "@/assets/images/collabora/assemblea-estrazione.jpg?img"
import assembleaGruppo from "@/assets/images/collabora/assemblea-gruppo.jpg?img"
import assembleaIntervento from "@/assets/images/collabora/assemblea-intervento.jpg?img"
import assembleaPlatea from "@/assets/images/collabora/assemblea-platea.jpg?img"
import assembleaPresentazione from "@/assets/images/collabora/assemblea-presentazione.jpg?img"
import assembleaProposte from "@/assets/images/collabora/assemblea-proposte.jpg?img"
import assembleaPubblico from "@/assets/images/collabora/assemblea-pubblico.jpg?img"
import assembleaRelazione from "@/assets/images/collabora/assemblea-relazione.jpg?img"
import assembleaSaluto from "@/assets/images/collabora/assemblea-saluto.jpg?img"
import eventoBandiera from "@/assets/images/collabora/evento-bandiera.jpg?img"
import festivalUniversitario from "@/assets/images/collabora/festival-universitario.jpg?img"
import openDay from "@/assets/images/collabora/open-day.jpg?img"
import pallavoloParco from "@/assets/images/collabora/pallavolo-parco.jpg?img"
import standIscrizioni from "@/assets/images/collabora/stand-iscrizioni.jpg?img"
import standLavagna from "@/assets/images/collabora/stand-lavagna.jpg?img"
import standStaff from "@/assets/images/collabora/stand-staff.jpg?img"
import swissAiWeeks from "@/assets/images/collabora/swiss-ai-weeks.jpg?img"
import swissAiWeeksLavoro from "@/assets/images/collabora/swiss-ai-weeks-lavoro.jpg?img"
import swissAiWeeksTeam from "@/assets/images/collabora/swiss-ai-weeks-team.jpg?img"
import teamParco from "@/assets/images/collabora/team-parco.jpg?img"
import welcomeCornice from "@/assets/images/collabora/welcome-cornice.jpg?img"
import welcomeFest from "@/assets/images/collabora/welcome-fest.jpg?img"
import { Glass } from "@/components/glass"
import { Image, type StaticImage } from "@/components/image"
import { CONTAINER } from "@/components/layout/page"
import { Carousel, CarouselContent, CarouselDots, CarouselItem } from "@/components/ui/carousel"

/** `position` keeps the faces in a portrait photo when the 4:3 slide crops it */
type Photo = { image: StaticImage; alt: string; position?: string }

// Shuffled on purpose: no two slides in a row (counting the loop back to the first) come from the same event
const photos: Photo[] = [
  { image: teamParco, alt: "Lo staff di PoliNetwork in posa in un parco" },
  { image: assembleaIntervento, alt: "Un candidato parla all’assemblea dei soci di PoliNetwork" },
  { image: apematricoleGioco, alt: "Studenti giocano sotto la bandiera di PoliNetwork all’ApeMatricole" },
  { image: assembleaPresentazione, alt: "Una presentazione all’assemblea dei soci di PoliNetwork" },
  { image: swissAiWeeks, alt: "Una presentazione alle Swiss {ai} Weeks" },
  { image: assembleaPlatea, alt: "I soci di PoliNetwork in aula ascoltano i candidati all’assemblea" },
  { image: standStaff, alt: "Lo staff di PoliNetwork allo stand con la lavagna Poli Pauze" },
  { image: assembleaGruppo, alt: "Foto di gruppo all’assemblea dei soci di PoliNetwork", position: "50% 70%" },
  { image: openDay, alt: "Studenti davanti al Politecnico di Milano durante l’Open Day" },
  { image: assembleaSaluto, alt: "Un membro del direttivo saluta i soci all’assemblea" },
  { image: swissAiWeeksTeam, alt: "Il team di PoliNetwork alle Swiss {ai} Weeks" },
  { image: apematricoleBrindisi, alt: "Una ragazza dello staff di PoliNetwork brinda all’ApeMatricole" },
  { image: assembleaCandidati, alt: "I candidati al consiglio direttivo durante il dibattito" },
  { image: festivalUniversitario, alt: "Gli stand del Festival Universitario 2026" },
  { image: pallavoloParco, alt: "Lo staff di PoliNetwork gioca a pallavolo in un parco" },
  { image: standIscrizioni, alt: "Lo staff di PoliNetwork accoglie uno studente allo stand", position: "50% 30%" },
  { image: assembleaEstrazione, alt: "Il direttivo di PoliNetwork gira la ruota dell’estrazione all’assemblea" },
  { image: welcomeFest, alt: "La folla di studenti al Welcome Fest" },
  { image: assembleaProposte, alt: "Il direttivo di PoliNetwork commenta le proposte dei soci" },
  { image: swissAiWeeksLavoro, alt: "Il team di PoliNetwork al lavoro durante le Swiss {ai} Weeks" },
  { image: eventoBandiera, alt: "Un membro dello staff di PoliNetwork al telefono con la bandiera dell’associazione" },
  { image: assembleaCandidate, alt: "Tre candidate al consiglio direttivo di PoliNetwork" },
  { image: apematricoleStaff, alt: "Foto di gruppo dello staff di PoliNetwork all’ApeMatricole" },
  { image: standLavagna, alt: "Lo staff di PoliNetwork allo stand con la lavagna dei post-it" },
  { image: assembleaRelazione, alt: "Un membro dello staff presenta il lavoro del suo team" },
  { image: welcomeCornice, alt: "Tre studenti in posa nella cornice “You are connected” di PoliNetwork" },
  { image: assembleaPubblico, alt: "I soci di PoliNetwork seguono l’assemblea" },
]

/** Photos of past events and collaborations, between the two invitations and the contacts. */
export function PhotoSlider() {
  return (
    <section aria-label="Le nostre collaborazioni in foto" className={CONTAINER}>
      <Carousel opts={{ align: "start", loop: true }}>
        <CarouselContent className="-ml-6">
          {photos.map((photo) => (
            // One photo on phones, two on tablets, three from desktop
            <CarouselItem key={photo.alt} className="basis-[85%] pl-6 sm:basis-1/2 xl:basis-1/3">
              <Glass className="relative aspect-[4/3] overflow-hidden rounded-rectangles border-white/50 bg-background-blur p-0">
                <Image
                  src={photo.image}
                  alt={photo.alt}
                  fill
                  sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 85vw"
                  className="object-cover"
                  style={photo.position ? { objectPosition: photo.position } : undefined}
                />
              </Glass>
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className="mt-6 h-4">
          <CarouselDots />
        </div>
      </Carousel>
    </section>
  )
}
