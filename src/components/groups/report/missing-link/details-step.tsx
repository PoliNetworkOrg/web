import { useTranslations } from "use-intl"
import { Glass } from "@/components/glass"
import { Button } from "@/components/ui/button"
import { DialogDescription, DialogFooter, DialogHeader } from "@/components/ui/dialog"
import { SendIcon } from "@/components/ui/send-icon"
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
  status: "idle" | "submitting" | "error" | "rateLimited"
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
        <Glass
          frosted
          className="border-edge/50 bg-background-blur p-0 transition-colors duration-200 focus-within:border-edge focus-within:bg-surface/70 dark:border-edge dark:focus-within:border-white/60"
        >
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
      {(status === "error" || status === "rateLimited") && (
        <p aria-live="polite" className="typo-body-small animate-content-enter text-red-600 dark:text-red-300">
          {t(status === "rateLimited" ? "rateLimited" : "error")}
        </p>
      )}
      <DialogFooter>
        <Button size="lg" className="px-4" disabled={!details.trim() || status === "submitting"} onClick={onSubmit}>
          <SendIcon sending={status === "submitting"} />
          {status === "submitting" ? t("sending") : t("send")}
        </Button>
      </DialogFooter>
    </>
  )
}
