import { FiArrowUpRight } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"

export function AboutUs() {
  const t = useTranslations("home.aboutUs")
  return (
    // Full screen only from lg: on phones and tablets one sentence and a button would float in an empty screen
    <section className="mx-auto flex w-full max-w-4xl flex-col items-center justify-center gap-10 pt-14 pr-[max(1.875rem,env(safe-area-inset-right))] pb-28 pl-[max(1.875rem,env(safe-area-inset-left))] text-center sm:gap-14 sm:py-24 lg:min-h-svh lg:py-12">
      <h2 className="typo-display-fluid-medium text-balance text-gradient-arriving">{t("title")}</h2>

      <Button variant="primary" size="lg" asChild>
        <Link href="/struttura">
          {t("cta")}
          <FiArrowUpRight className="nudge-out" />
        </Link>
      </Button>
    </section>
  )
}
