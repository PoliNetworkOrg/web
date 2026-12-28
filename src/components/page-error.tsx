import { useRouter } from "@tanstack/react-router"
import { useTransition } from "react"
import { useTranslations } from "use-intl"
import { CONTAINER, PAGE_HERO_TOP, SECTION_TITLE } from "@/components/layout/page"
import { Button } from "@/components/ui/button"

export function PageError() {
  const t = useTranslations("common")
  const router = useRouter()
  const [retrying, startRetry] = useTransition()

  return (
    <main className={`${CONTAINER} ${PAGE_HERO_TOP} flex flex-col items-center gap-6 pb-28 text-center`}>
      <div role="alert" className="flex flex-col gap-3">
        <h1 className={SECTION_TITLE}>{t("errors.pageTitle")}</h1>
        <p className="typo-body-large">{t("errors.pageDescription")}</p>
      </div>
      <Button type="button" disabled={retrying} onClick={() => startRetry(() => router.invalidate({ sync: true }))}>
        {retrying ? t("status.loading") : t("actions.retry")}
      </Button>
    </main>
  )
}
