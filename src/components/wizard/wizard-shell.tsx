import { useRouter } from "@tanstack/react-router"
import type { ReactNode } from "react"
import { FiArrowLeft, FiX } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { ButtonIcon } from "@/components/button-icon"
import { cn } from "@/lib/utils"

const STEPS = ["school", "level", "course"] as const

type WizardShellProps = {
  activeStep: number
  title: string
  caption?: string
  captionPosition?: "above" | "below"
  backHref?: string
  closeHref?: string
  action?: ReactNode
  children: ReactNode
}

export function WizardShell({
  activeStep,
  title,
  caption,
  captionPosition = "below",
  backHref,
  closeHref = "/gruppi",
  action,
  children,
}: WizardShellProps) {
  const router = useRouter()
  const t = useTranslations("gruppi.wizard")

  // The card around the step is `WizardFrame`, rendered by the flow's layout so it persists between steps
  return (
    <>
      <div className="flex shrink-0 items-end gap-2 sm:gap-4 md:gap-6">
        <ButtonIcon
          variant="glass"
          icon={FiArrowLeft}
          iconClassName="size-5"
          className="md:rounded-full md:bg-white/60 md:backdrop-blur-none"
          aria-label={t("back")}
          onClick={() => (backHref ? router.navigate({ href: backHref, replace: true }) : router.history.back())}
        />

        <ol className="flex min-w-0 flex-1 items-end justify-between gap-1 md:gap-4">
          {STEPS.map((step, index) => (
            <li
              key={step}
              aria-current={index === activeStep ? "step" : undefined}
              className={cn(
                "md:typo-label-large typo-label-medium border-b-5 pb-2 text-center uppercase md:flex-1",
                // Below 340px "MAGISTRALE" is wider than its column at 12px: 11px without tracking still fits
                "max-[339px]:typo-label-small max-[339px]:tracking-normal",
                index === 1 ? "min-w-0 flex-1" : "shrink-0 whitespace-nowrap md:whitespace-normal",
                index <= activeStep ? "border-blue-primary text-blue-primary" : "border-white/40 text-text-secondary"
              )}
            >
              {t(`steps.${step}`)}
            </li>
          ))}
        </ol>

        <ButtonIcon
          variant="glass"
          icon={FiX}
          iconClassName="size-5"
          className="md:rounded-full md:bg-white/60 md:backdrop-blur-none"
          aria-label={t("close")}
          onClick={() => router.navigate({ href: closeHref })}
        />
      </div>

      <div key={activeStep} className="flex min-h-0 flex-1 animate-content-enter flex-col gap-6 md:gap-10">
        <div className="flex shrink-0 flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col items-center gap-2.5 text-center md:items-start md:text-left">
            {captionPosition === "above" && caption && (
              <p className="typo-body-medium md:typo-body-large text-text-secondary">{caption}</p>
            )}
            <h1
              className={cn(
                "typo-title-large md:typo-display-small text-text-primary",
                captionPosition === "below" && "order-1 md:order-2"
              )}
            >
              {title}
            </h1>
            {captionPosition === "below" && caption && (
              <p className="typo-body-medium md:typo-body-large order-2 text-text-secondary md:order-1">{caption}</p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      </div>
    </>
  )
}
