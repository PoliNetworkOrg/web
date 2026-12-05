import { useTranslations } from "use-intl"
import { CONTAINER, PAGE_HERO } from "@/components/layout/page"
import { RevealGroup } from "@/components/reveal"
import { Hero } from "@/components/ui/hero"

export function VisionSection() {
  const t = useTranslations("chiSiamo.hero")
  return (
    <RevealGroup as="section" className={`${CONTAINER} ${PAGE_HERO}`}>
      <Hero title={t("title")} description={t("description")} />
    </RevealGroup>
  )
}
