import { type ReactNode, useRef, useState } from "react"
import { FiAlertCircle, FiCheckCircle, FiLink } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { ButtonIcon } from "@/components/button-icon"
import { ReportBrokenLinkFlow } from "@/components/groups/report/broken-link-flow"
import { ReportMissingLinkFlow } from "@/components/groups/report/missing-link"
import type { MissingLinkTarget } from "@/components/groups/report/missing-link/types"
import { SelectableCardIcon } from "@/components/groups/report/selectable-card-icon"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
} from "@/components/ui/dialog"
import { reportGroupLinkFn } from "@/queries/functions"
import type { BrokenGroupLinkReportInput, MissingGroupLinkReportInput } from "@/queries/types"

type View = "problem" | "broken" | "missing" | "confirmation" | "done"

export function ReportFinderDialog({
  trigger,
  selectedReport,
  selectedGroupName,
  missingLinkTarget,
}: {
  trigger: ReactNode
  selectedReport?: BrokenGroupLinkReportInput
  selectedGroupName?: string
  missingLinkTarget?: MissingLinkTarget
}) {
  const t = useTranslations("gruppi.report")
  const [open, setOpen] = useState(false)
  const [view, setView] = useState<View>("problem")
  const [report, setReport] = useState<BrokenGroupLinkReportInput | null>(null)
  const [groupName, setGroupName] = useState("")
  const [status, setStatus] = useState<"idle" | "submitting" | "error" | "rateLimited">("idle")
  const inFlightRef = useRef(false)
  const requestIdRef = useRef(0)

  function reset() {
    requestIdRef.current++
    inFlightRef.current = false
    setView("problem")
    setReport(null)
    setGroupName("")
    setStatus("idle")
  }

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (!next) {
      // Keep the current screen in place while Radix plays the exit animation.
      requestIdRef.current++
      inFlightRef.current = false
      return
    }

    reset()
    if (selectedReport && selectedGroupName) {
      setReport(selectedReport)
      setGroupName(selectedGroupName)
      setView("confirmation")
    }
  }

  async function submit(input: BrokenGroupLinkReportInput | MissingGroupLinkReportInput) {
    if (inFlightRef.current) return
    inFlightRef.current = true
    const requestId = ++requestIdRef.current

    setStatus("submitting")
    const result = await reportGroupLinkFn({ data: input })
    if (requestId !== requestIdRef.current) return // dialog was reset/closed meanwhile

    inFlightRef.current = false
    if (result.ok) {
      setView("done")
      setStatus("idle")
      return
    }

    setStatus(result.error === "RATE_LIMITED" ? "rateLimited" : "error")
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className={view === "broken" ? "overflow-visible" : undefined}>
        {view === "done" ? (
          <>
            <DialogHeader title={t("done.title")}>
              <DialogDescription>{t("done.description")}</DialogDescription>
            </DialogHeader>
            <DialogFooter className="w-full flex-row justify-start sm:justify-start">
              <Button variant="primary" onClick={() => handleOpenChange(false)}>
                {t("done.close")}
              </Button>
            </DialogFooter>
          </>
        ) : view === "confirmation" && report ? (
          <>
            <DialogHeader
              title={t("confirm.title")}
              onBack={() => {
                setView("broken")
                setStatus("idle")
              }}
            >
              <DialogDescription>{t("confirm.description")}</DialogDescription>
            </DialogHeader>
            <Card className="h-auto w-full flex-row items-center gap-3 px-5 py-4">
              <CardAction icon={FiAlertCircle} iconSize="sm" gradient={false} className="static shrink-0" />
              <CardContent className="typo-body-medium min-w-0 text-text-primary">
                {t("confirm.summary", { platform: report.type === "tg" ? "Telegram" : "WhatsApp", group: groupName })}
              </CardContent>
            </Card>
            {(status === "error" || status === "rateLimited") && (
              <p aria-live="polite" className="typo-body-small text-red-600">
                {t(status === "rateLimited" ? "rateLimited" : "error")}
              </p>
            )}
            <DialogFooter>
              <ButtonIcon
                icon={FiCheckCircle}
                text={status === "submitting" ? t("sending") : t("send")}
                disabled={status === "submitting"}
                onClick={() => void submit(report)}
              />
            </DialogFooter>
          </>
        ) : view === "broken" ? (
          <ReportBrokenLinkFlow
            onBack={reset}
            onSelect={(selectedReport, selectedGroupName) => {
              setReport(selectedReport)
              setGroupName(selectedGroupName)
              setView("confirmation")
            }}
          />
        ) : view === "missing" ? (
          <ReportMissingLinkFlow
            onBack={reset}
            onSubmit={(missingReport) => void submit(missingReport)}
            status={status}
            target={missingLinkTarget}
          />
        ) : (
          <>
            <DialogHeader title={t("choose.title")} titleClassName="typo-title-large" />
            <div className="grid grid-cols-2 gap-3">
              <SelectableCardIcon title={t("choose.broken")} icon={FiLink} onClick={() => setView("broken")} />
              <SelectableCardIcon title={t("choose.missing")} icon={FiAlertCircle} onClick={() => setView("missing")} />
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
