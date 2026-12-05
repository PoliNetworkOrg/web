import { FiArrowUpRight } from "react-icons/fi"
import { useTranslations } from "use-intl"
import groupPhoto from "@/assets/images/contact/group.png?img"
import { Highlight } from "@/components/collabora/section"
import { Image } from "@/components/image"
import { CONTAINER, SECTION_LEAD, SECTION_TITLE } from "@/components/layout/page"
import { Link } from "@/components/link"
import { RevealGroup } from "@/components/reveal"
import { Button } from "@/components/ui/button"

export function GroupsSection() {
  const t = useTranslations("contatti.groups")
  return (
    <RevealGroup as="section" className={`${CONTAINER} grid items-center gap-10 xl:grid-cols-2 xl:gap-16`}>
      <div className="flex flex-col items-center gap-6 text-center xl:items-start xl:text-start">
        <h2 className={SECTION_TITLE}>{t.rich("title", { br: () => <br /> })}</h2>

        <p className={`${SECTION_LEAD} max-w-2xl`}>
          {t.rich("description", { highlight: (chunks) => <Highlight>{chunks}</Highlight> })}
        </p>

        <Button variant="primary" size="lg" className="mt-2" asChild>
          <Link href="/gruppi">
            {t("cta")}
            <FiArrowUpRight />
          </Link>
        </Button>
      </div>

      <Image
        src={groupPhoto}
        alt={t("photoAlt")}
        width={512}
        height={246}
        sizes="(min-width: 80rem) 600px, (min-width: 42rem) 672px, 100vw"
        // The source is only 512px wide: capped at 672px so it never stretches past ~1.3x
        className="mx-auto h-auto w-full max-w-2xl rounded-rectangles xl:max-w-none"
      />
    </RevealGroup>
  )
}
