import { FiBook, FiStar } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { SelectableCardIcon } from "@/components/groups/report/selectable-card-icon"
import { DialogDescription, DialogHeader } from "@/components/ui/dialog"
import type { ReportMissingLinkCategory } from "./types"

export function CategoryStep({
  onBack,
  onSelect,
}: {
  onBack: () => void
  onSelect: (category: ReportMissingLinkCategory) => void
}) {
  const t = useTranslations("gruppi.report.missing")
  return (
    <>
      <DialogHeader title={t("title")} onBack={onBack}>
        <DialogDescription>{t("category")}</DialogDescription>
      </DialogHeader>
      <div className="grid grid-cols-2 gap-3">
        <SelectableCardIcon title={t("didattica")} icon={FiBook} onClick={() => onSelect("didattica")} />
        <SelectableCardIcon title={t("extra")} icon={FiStar} onClick={() => onSelect("extra")} />
      </div>
    </>
  )
}
