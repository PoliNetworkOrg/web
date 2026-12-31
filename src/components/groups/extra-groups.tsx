import { FiCloudOff, FiUsers } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { CardCourseGroup } from "@/components/card-course-group"
import { FLOW_MAIN, FlowHeader } from "@/components/layout/flow-header"
import { EmptyState } from "@/components/ui/empty-state"
import type { MergedGroup } from "@/utils/merge-groups"

/**
 * `groups`: the extra groups, already merged by title and sorted (see `fetchExtraGroups`). `unavailable`: the backend
 * couldn't be asked, and the page says so instead of "no groups".
 */
export function ExtraGroups({ groups: extraGroups, unavailable }: { groups: MergedGroup[]; unavailable: boolean }) {
  const t = useTranslations("gruppi")
  return (
    <main className={FLOW_MAIN}>
      <FlowHeader title={t("extra.title")} backHref="/gruppi" />

      {extraGroups.length > 0 ? (
        <div className="flex flex-col gap-3">
          {extraGroups.map((g) => (
            <CardCourseGroup
              key={g.key}
              groupName={g.title}
              waJoinUrl={g.waJoinUrl}
              waGroupId={g.waGroupId}
              tgJoinUrl={g.tgJoinUrl}
              tgGroupId={g.tgGroupId}
            />
          ))}
        </div>
      ) : (
        <EmptyState icon={unavailable ? FiCloudOff : FiUsers}>
          {unavailable ? t("unavailable") : t("extra.empty")}
        </EmptyState>
      )}
    </main>
  )
}
