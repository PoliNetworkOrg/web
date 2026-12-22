import { CardDeck } from "@/components/card-deck"
import { InfoCard, type InfoCardData } from "@/components/collabora/info-card"
import { cn } from "@/lib/utils"

const cardClassName = "h-full md:p-6"
const titleClassName = "md:typo-title-large md:whitespace-normal text-balance"

/** `carousel`: on phones the cards are a deck instead of a stack */
export function JoinCards({ cards, carousel = false }: { cards: InfoCardData[]; carousel?: boolean }) {
  const render = (card: InfoCardData) => (
    <InfoCard key={card.title} card={card} className={cardClassName} titleClassName={titleClassName} />
  )
  return (
    <>
      <div className={cn("grid min-w-0 gap-7.5 md:grid-cols-2", carousel && "max-md:hidden")}>{cards.map(render)}</div>
      {carousel && <CardDeck items={cards} getKey={(card) => card.title} render={render} className="md:hidden" />}
    </>
  )
}
