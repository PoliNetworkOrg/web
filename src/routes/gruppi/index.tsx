import { createFileRoute } from "@tanstack/react-router"
import { FiBook, FiStar } from "react-icons/fi"
import { CardIcon } from "@/components/card-icon"
import { GroupSearch } from "@/components/home/group-search"
import { CONTAINER, CONTENT_HERO_GAP, CONTENT_MAIN, PAGE_HERO_TOP } from "@/components/layout/page"
import { Hero } from "@/components/ui/hero"
import { pageMeta, STATIC_PAGE_HEADERS } from "@/lib/seo"
import { cn } from "@/lib/utils"

const groups = [
  {
    title: "Gruppi Didattici",
    caption: "Ingegneria, Architettura, Design, e tutti i gruppi del tuo corso di studi.",
    href: "/gruppi/didattica",
    icon: FiBook,
    cta: "Inizia",
  },
  {
    title: "Gruppi Extra",
    caption: "Affitti, mercatino, eventi, hobby e tutto ciò che riguarda la vita studentesca.",
    href: "/gruppi/extra",
    icon: FiStar,
    cta: "Esplora",
  },
] as const

export const Route = createFileRoute("/gruppi/")({
  head: () => ({
    meta: pageMeta({
      title: "Gruppi",
      description: "Esplora i gruppi del Politecnico di Milano, dai gruppi didattici a quelli extra-curriculari.",
    }),
  }),
  headers: () => STATIC_PAGE_HEADERS,
  component: Home,
})

function Home() {
  return (
    <main className={CONTENT_MAIN}>
      {/* The search and the two kinds of group are the page's content, as the search and the tabs are on the FAQ */}
      <section className={cn(CONTAINER, PAGE_HERO_TOP, CONTENT_HERO_GAP, "flex flex-col items-center")}>
        <Hero title="Gruppi" description="Trova i gruppi del tuo corso e quelli per vivere al meglio il Politecnico" />

        <div className="flex w-full flex-col items-center gap-12 md:gap-16">
          <GroupSearch />
          <div className="flex w-full flex-col items-center justify-center gap-4 md:flex-row md:gap-13">
            {groups.map((group) => (
              <CardIcon
                key={group.title}
                title={group.title}
                description={group.caption}
                href={group.href}
                icon={group.icon}
                cta={group.cta}
                align="start"
                hoverEffect
                className="w-full max-w-108"
                size="compact"
              />
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
