import { FiBookOpen } from "react-icons/fi"
import { useTranslations } from "use-intl"
import AccordionList from "@/components/accordion-list"
import { GENERAL_GUIDES } from "@/components/guides/constants"
import { FLOW_MAIN, FlowHeader } from "@/components/layout/flow-header"
import { EmptyState } from "@/components/ui/empty-state"

export function GeneralGuides() {
  const t = useTranslations("guide.general")
  return (
    <main className={FLOW_MAIN}>
      <FlowHeader title={t("title")} backHref="/guide" replaceBack />

      {GENERAL_GUIDES.length > 0 ? (
        <AccordionList items={GENERAL_GUIDES} />
      ) : (
        <EmptyState icon={FiBookOpen}>{t("empty")}</EmptyState>
      )}
    </main>
  )
}
