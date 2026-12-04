import { FiArrowUpRight } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { CONTAINER, SECTION_TITLE } from "@/components/layout/page"
import { Link } from "@/components/link"
import { RevealGroup } from "@/components/reveal"
import { Button } from "@/components/ui/button"

const blocks = [
  { key: "story", href: "/storia" },
  { key: "structure", href: "/struttura" },
] as const

export function HistorySection() {
  const t = useTranslations("chiSiamo.history")
  return (
    <RevealGroup as="section" className={`${CONTAINER} grid gap-16 md:grid-cols-2 md:gap-10 lg:gap-16`}>
      {blocks.map((block) => (
        <div key={block.key} className="flex flex-col items-center gap-5 text-center">
          <h2 className={SECTION_TITLE}>{t(`${block.key}.title`)}</h2>
          <p className="typo-body-large max-w-120 text-balance">{t(`${block.key}.description`)}</p>
          <Button variant="primary" size="lg" className="mt-auto w-fit" asChild>
            <Link href={block.href}>
              {t(`${block.key}.cta`)}
              <FiArrowUpRight aria-hidden />
            </Link>
          </Button>
        </div>
      ))}
    </RevealGroup>
  )
}
