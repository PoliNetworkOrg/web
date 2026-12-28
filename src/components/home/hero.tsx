import { FiNavigation } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { Link } from "@/components/link"
import { Button } from "../ui/button"
import { GroupSearch } from "./group-search"

export function Hero() {
  const t = useTranslations("home.hero")
  return (
    // Full screen from sm; on phones it ends after the buttons, so the projects follow at the site's section rhythm
    <section className="flex min-h-svh w-full flex-col items-center justify-center pt-36 pr-[max(1.5rem,env(safe-area-inset-right))] pb-14 pl-[max(1.5rem,env(safe-area-inset-left))] sm:py-36 sm:pr-[max(2.5rem,env(safe-area-inset-right))] sm:pl-[max(2.5rem,env(safe-area-inset-left))]">
      <div className="flex w-full max-w-6xl flex-col items-center gap-10 text-center sm:gap-14">
        <h1 className="typo-display-fluid-large text-balance text-gradient-grey motion-safe:animate-hero-light">
          {t("title")}
        </h1>

        <div className="flex w-full flex-col items-center gap-6">
          <GroupSearch showExamples />

          <Button
            variant="primary"
            size="lg"
            className="[animation-delay:var(--motion-step)] motion-safe:animate-hero-enter"
            asChild
          >
            <Link href="/gruppi">
              {t("moreGroups")}
              <FiNavigation className="nudge-out" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
