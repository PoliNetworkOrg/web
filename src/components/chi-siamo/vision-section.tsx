import { useTranslations } from "use-intl"
import { CONTAINER, PAGE_HERO } from "@/components/layout/page"
import { Hero } from "@/components/ui/hero"

export function VisionSection() {
  const t = useTranslations("chiSiamo.hero")
  return (
    <section className={`${CONTAINER} ${PAGE_HERO}`}>
      <Hero title={t("title")} description={t("description")} />
    </section>
  )
}
