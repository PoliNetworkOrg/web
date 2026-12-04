import { useTranslations } from "use-intl"
import { CardPathSelection } from "@/components/card-path-selection"
import { Button } from "@/components/ui/button"
import { DialogDescription, DialogFooter, DialogHeader } from "@/components/ui/dialog"
import { getLevelsForSchool } from "@/components/wizard/constants"

export function LevelStep({
  schoolName,
  schoolSlug,
  onBack,
  onSelectLevel,
  onSpecifyMissing,
}: {
  schoolName?: string
  schoolSlug: string
  onBack: () => void
  onSelectLevel: (levelSlug: string) => void
  onSpecifyMissing: () => void
}) {
  const t = useTranslations("gruppi")
  return (
    <>
      <DialogHeader title={t("report.missing.title")} onBack={onBack}>
        <DialogDescription>{schoolName}</DialogDescription>
      </DialogHeader>
      <div className="flex flex-col gap-3">
        {getLevelsForSchool(schoolSlug).map((item) => (
          <button
            key={item.slug}
            type="button"
            className="rounded-rectangles text-left focus-visible:ring-2 focus-visible:ring-blue-primary"
            onClick={() => onSelectLevel(item.slug)}
          >
            <CardPathSelection caption={t(`levels.${item.key}.name`)} className="w-full px-5 py-4" icon={item.icon} />
          </button>
        ))}
      </div>
      <DialogFooter>
        <Button variant="primary" onClick={onSpecifyMissing}>
          {t("report.missing.specify")}
        </Button>
      </DialogFooter>
    </>
  )
}
