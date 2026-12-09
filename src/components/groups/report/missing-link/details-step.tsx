import { FiCheckCircle } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { ButtonIcon } from "@/components/button-icon"
import { Glass } from "@/components/glass"
import { DialogDescription, DialogFooter, DialogHeader } from "@/components/ui/dialog"
import type { ReportMissingLinkCategory } from "./types"

export function DetailsStep({
  path,
  category,
  details,
  status,
  onBack,
  onChangeDetails,
  onSubmit,
}: {
  path: string
  category: ReportMissingLinkCategory | null
  details: string
  status: "idle" | "submitting" | "error"
  onBack: () => void
  onChangeDetails: (value: string) => void
  onSubmit: () => void
}) {
  const t = useTranslations("gruppi.report")
  return (
    <>
      <DialogHeader title={t("details.title")} onBack={onBack}>
        <DialogDescription>{path}</DialogDescription>
      </DialogHeader>
      <label className="flex flex-col gap-2" htmlFor="missing-link-details">
        <span className="typo-body-medium text-text-primary">{t("details.label")}</span>
        {/* The textarea drops its outline: the field brightens instead, like the Input */}
        <Glass className="border-edge/50 bg-background-blur p-0 transition-colors duration-200 focus-within:border-edge focus-within:bg-surface/70 dark:border-edge dark:focus-within:border-white/60">
          <textarea
            id="missing-link-details"
            className="typo-body-medium min-h-28 w-full resize-y bg-transparent p-4 text-text-primary outline-none placeholder:text-text-secondary"
            value={details}
            maxLength={500}
            placeholder={category === "extra" ? t("details.placeholderExtra") : t("details.placeholderCourse")}
            onChange={(event) => onChangeDetails(event.target.value)}
          />
        </Glass>
      </label>
      {status === "error" && (
        <p aria-live="polite" className="typo-body-small text-red-600 dark:text-red-300">
          {t("error")}
        </p>
      )}
      <DialogFooter>
        <ButtonIcon
          icon={FiCheckCircle}
          text={status === "submitting" ? t("sending") : t("send")}
          disabled={!details.trim() || status === "submitting"}
          onClick={onSubmit}
        />
      </DialogFooter>
    </>
  )
}
