import { useTranslations } from "use-intl"
import { CONTAINER, SECTION_LEAD, SECTION_TITLE } from "@/components/layout/page"
import { RevealGroup } from "@/components/reveal"
import { cn } from "@/lib/utils"
import { highlight } from "./section"

export function CollaborationSection() {
  const t = useTranslations("collabora.collaboration")
  return (
    <RevealGroup as="section" className={CONTAINER}>
      <div className="flex flex-col gap-6 max-lg:items-center max-lg:text-center md:gap-3">
        <h2 className={SECTION_TITLE}>{t("title")}</h2>
        <div className={cn(SECTION_LEAD, "flex flex-col gap-5 pb-2 md:gap-3 md:pb-0")}>
          {/* Figma runs this paragraph 959px wide at 24px; at 20px that is ~90 characters a line, so it narrows below 3xl */}
          <p className="3xl:max-w-239.75 md:max-w-180">{t.rich("community", { blue: highlight })}</p>
          <p className="md:max-w-161">{t("together")}</p>
        </div>
      </div>
    </RevealGroup>
  )
}
