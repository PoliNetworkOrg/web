import { useTranslations } from "use-intl"
import { GroupSearch, type SearchGroup } from "@/components/home/group-search"
import { DialogDescription, DialogHeader } from "@/components/ui/dialog"
import type { BrokenGroupLinkReportInput } from "@/queries/types"

export function ReportBrokenLinkFlow({
  onBack,
  onSelect,
}: {
  onBack: () => void
  onSelect: (report: BrokenGroupLinkReportInput, groupName: string) => void
}) {
  const t = useTranslations("gruppi.report.broken")
  function selectGroup(group: SearchGroup) {
    onSelect(
      {
        groupId: group.telegramId,
        type: group.type,
        reportType: "broken_link",
        reportedLink: group.link,
      },
      group.title
    )
  }

  return (
    <>
      <DialogHeader title={t("title")} onBack={onBack}>
        <DialogDescription>{t("description")}</DialogDescription>
      </DialogHeader>
      <GroupSearch onSelect={selectGroup} />
    </>
  )
}
