import { FiDownload } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { Button } from "@/components/ui/button"

/** The university's PDFs, kept in /public: one laid out like a poster, one for phones */
const FILES = [
  { key: "desktop", href: "/calendario/calendario-accademico-2026-2027-desktop.pdf" },
  { key: "mobile", href: "/calendario/calendario-accademico-2026-2027-mobile.pdf" },
] as const

/** The two downloads, at the top right of the calendar */
export function Downloads() {
  const t = useTranslations("calendario")
  return (
    <nav
      aria-label={t("download.label")}
      className="mx-auto mb-4 flex w-full max-w-450 flex-wrap justify-end gap-2 sm:gap-3"
    >
      {FILES.map(({ key, href }) => (
        <Button key={key} asChild variant="glass" size="lg" className="typo-label-medium border border-white/50">
          <a href={href} download>
            <FiDownload aria-hidden />
            {t(`download.${key}`)}
          </a>
        </Button>
      ))}
    </nav>
  )
}
