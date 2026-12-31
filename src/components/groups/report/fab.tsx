import { useLocation } from "@tanstack/react-router"
import { FiFlag } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { ButtonIcon } from "@/components/button-icon"
import { ReportFinderDialog } from "@/components/groups/report/finder-dialog"
import { missingLinkTargetFromPath } from "@/utils/missing-link-target"

export function ReportFab() {
  const t = useTranslations("gruppi.report")
  const missingLinkTarget = missingLinkTargetFromPath(useLocation({ select: (location) => location.pathname }))

  return (
    <ReportFinderDialog
      missingLinkTarget={missingLinkTarget}
      trigger={
        <ButtonIcon
          icon={FiFlag}
          variant="secondary"
          size="icon-lg"
          aria-label={t("open")}
          className="fixed right-[max(1.25rem,env(safe-area-inset-right))] bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 touch-manipulation rounded-full shadow-lg sm:right-[max(2rem,env(safe-area-inset-right))]"
        />
      }
    />
  )
}
