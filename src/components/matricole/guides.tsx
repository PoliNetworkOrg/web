import { useLocale, useTranslations } from "use-intl"
import { CardDeck } from "@/components/card-deck"
import { CardIcon } from "@/components/card-icon"
import { CONTAINER, SECTION_TITLE } from "@/components/layout/page"
import { cn } from "@/lib/utils"
import type { FreshmanContent } from "@/queries/types"
import { CardGroup } from "../card-group"
import { FEATURED_CARD, freshmanCardProps } from "./cards"
import { techTools } from "./constants"

export function MatricoleGuides({ content }: { content: FreshmanContent }) {
  const t = useTranslations("matricole.guides")
  const locale = useLocale()
  const guides = content.resources.filter((card) => card.group === "guides")
  const materials = content.resources.filter((card) => card.group === "materials")
  const tools = content.resources.filter((card) => card.group === "tools")
  return (
    <section className={cn(CONTAINER, "flex flex-col gap-8 sm:gap-12")}>
      <h2 className={cn(SECTION_TITLE, "max-lg:text-center")}>{t("title")}</h2>

      <div className="flex flex-col gap-16 sm:gap-6">
        {/* 5/12 for the large card: at 1:1 the 2×2 grid next to it squeezed its titles onto two lines */}
        <div className="grid w-full gap-6 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          {/* The first guide joins the carousel below md; desktop shows it as a featured card */}
          {guides.slice(0, 1).map((guide) => (
            <CardIcon
              key={guide.id}
              {...freshmanCardProps(guide, locale)}
              {...FEATURED_CARD}
              className={cn(FEATURED_CARD.className, "hidden md:block")}
            />
          ))}
          <div className="hidden w-full gap-6 md:grid md:grid-cols-2">
            {guides.slice(1).map((guide) => (
              <CardIcon
                key={guide.id}
                {...freshmanCardProps(guide, locale)}
                align="inline"
                className="h-full"
                size="inline-sm"
              />
            ))}
          </div>
          {/* Phones and small tablets: a carousel instead of stacked cards */}
          <CardDeck
            items={guides}
            getKey={(guide) => guide.id}
            render={(guide) => (
              <CardIcon {...freshmanCardProps(guide, locale)} align="inline" className="h-full" size="inline-sm" />
            )}
            className="md:hidden"
          />
        </div>

        <CardGroup title={t("hub.title")} description={t("hub.description")}>
          <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-6 xl:grid-cols-4">
            {content.telegram.map((card) => (
              <CardIcon
                key={card.id}
                {...freshmanCardProps(card, locale)}
                rel="nofollow"
                align="inline"
                size="inline"
              />
            ))}
          </div>
        </CardGroup>

        <div className="grid w-full gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          {/* Large from sm up; on phones the same resource as a compact card */}
          {materials.map((material) => (
            <CardIcon
              key={material.id}
              {...freshmanCardProps(material, locale)}
              {...FEATURED_CARD}
              className={cn(FEATURED_CARD.className, "hidden sm:block")}
            />
          ))}
          {materials.map((material) => (
            <CardIcon
              key={`${material.id}-compact`}
              {...freshmanCardProps(material, locale)}
              align="inline"
              size="inline"
              className="sm:hidden"
            />
          ))}
          <CardGroup
            title={t("techTools.title")}
            description={t("techTools.description")}
            icon={techTools.icon}
            horizontal
          >
            <div className="flex flex-col gap-3 sm:gap-6">
              {tools.map((card) => (
                <CardIcon key={card.id} {...freshmanCardProps(card, locale)} align="inline" size="inline" />
              ))}
            </div>
          </CardGroup>
        </div>
      </div>
    </section>
  )
}
