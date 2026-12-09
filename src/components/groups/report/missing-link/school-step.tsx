import { useTranslations } from "use-intl"
import { SelectableCardIcon } from "@/components/groups/report/selectable-card-icon"
import { DialogDescription, DialogHeader } from "@/components/ui/dialog"
import { SCHOOLS } from "@/components/wizard/constants"
import { DEFAULT_SCHOOL_ICON, SCHOOL_ICONS } from "@/components/wizard/school-icons"

export function SchoolStep({ onBack, onSelect }: { onBack: () => void; onSelect: (schoolSlug: string) => void }) {
  const t = useTranslations("gruppi")
  return (
    <>
      <DialogHeader title={t("report.missing.title")} onBack={onBack}>
        <DialogDescription>{t("report.missing.school")}</DialogDescription>
      </DialogHeader>
      <div className="grid gap-3 sm:grid-cols-2">
        {SCHOOLS.map((item) => (
          <SelectableCardIcon
            key={item.slug}
            title={t(`schools.${item.key}`)}
            icon={SCHOOL_ICONS[item.slug] ?? DEFAULT_SCHOOL_ICON}
            className="school-card"
            onClick={() => onSelect(item.slug)}
          />
        ))}
      </div>
    </>
  )
}
