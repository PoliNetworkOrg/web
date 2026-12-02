import { useTranslations } from "use-intl"
import { CONTAINER, PAGE_HERO } from "@/components/layout/page"
import { Hero } from "@/components/ui/hero"

export function HistoryHero() {
  const t = useTranslations("storia.hero")
  return (
    <section className={`${CONTAINER} ${PAGE_HERO}`}>
      {/* A wider subtitle than the default: on one line from desktop, instead of wrapping in a narrow column */}
      <Hero title={t("title")} description={t("description")} descriptionClassName="max-w-260" />
    </section>
  )
}
