import { FiArrowUpRight } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { Link } from "@/components/link"
import { Reveal } from "@/components/reveal"
import { Button } from "@/components/ui/button"

export function AboutUs() {
  const t = useTranslations("home.aboutUs")
  return (
    // Full screen only from lg: on phones and tablets one sentence and a button would float in an empty screen
    <section className="mx-auto flex w-full max-w-4xl flex-col items-center justify-center gap-10 px-7.5 pt-14 pb-28 text-center sm:gap-14 sm:py-24 lg:min-h-svh lg:py-12">
      <Reveal
        as="h2"
        className="typo-display-fluid-medium text-balance bg-linear-to-r from-text-primary via-blue-secondary to-blue-primary bg-clip-text text-transparent"
      >
        {t("title")}
      </Reveal>

      <Reveal delay={0.12}>
        <Button variant="primary" size="lg" asChild>
          <Link href="/struttura">
            {t("cta")}
            <FiArrowUpRight />
          </Link>
        </Button>
      </Reveal>
    </section>
  )
}
