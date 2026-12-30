import { FiArrowUpRight } from "react-icons/fi"
import { useTranslations } from "use-intl"
import associationsImage from "@/assets/images/collabora_associations.jpg?img"
import companyImage from "@/assets/images/collabora_company.jpg?img"
import { Glass } from "@/components/glass"
import { Image } from "@/components/image"
import { CONTAINER, SECTION_LEAD, SECTION_TITLE } from "@/components/layout/page"
import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"

/** The two kinds of partners the text names, with the photos of their sections on /collabora */
const partners = [
  // The first photo is half covered by the second: its label sits at the top, the part that shows
  {
    key: "associations",
    image: associationsImage,
    className: "top-0 left-0",
    labelClassName: "top-3 sm:top-4",
  },
  { key: "companies", image: companyImage, className: "right-0 bottom-0", labelClassName: "bottom-3 sm:bottom-4" },
] as const

export function CollaboraSection() {
  const t = useTranslations("contatti.collabora")
  return (
    <section className={`${CONTAINER} grid items-center gap-12 lg:grid-cols-2 lg:gap-16`}>
      <div className="flex max-w-3xl flex-col items-start gap-6 max-lg:mx-auto max-lg:items-center max-lg:text-center">
        <h2 className={SECTION_TITLE}>{t("title")}</h2>

        <div className={`${SECTION_LEAD} flex flex-col gap-3`}>
          <p>
            {t.rich("description", {
              highlight: (chunks) => <span className="text-blue-secondary">{chunks}</span>,
            })}
          </p>
          <p>{t("more")}</p>
        </div>

        <Button variant="primary" size="lg" className="mt-2" asChild>
          <Link href="/collabora">
            {t("cta")}
            <FiArrowUpRight className="nudge-out" />
          </Link>
        </Button>
      </div>

      {/* Two overlapping photos, one per kind of partner, each named by a glass label */}
      <div aria-hidden className="relative mx-auto aspect-[5/4] w-full max-w-xl">
        {partners.map((partner) => (
          <div
            key={partner.key}
            className={`absolute aspect-[4/3] w-[68%] overflow-hidden rounded-rectangles shadow-xl ${partner.className}`}
          >
            <Image
              src={partner.image}
              alt=""
              fill
              // The 3:2 photo covers a 4:3 box, so it is drawn 1.125 times as wide as the box. In two columns the box
              // narrows with the screen until the column reaches `max-w-xl`, at 1344px
              sizes="(min-width: 1344px) 441px, (min-width: 1024px) calc(38.25vw - 73px), (min-width: 640px) 441px, 77vw"
              className="object-cover"
            />
            <Glass
              className={`typo-label-large absolute left-3 rounded-full border-edge/60 bg-surface/70 px-3 py-1.5 text-blue-secondary sm:left-4 ${partner.labelClassName}`}
            >
              {t(`partners.${partner.key}`)}
            </Glass>
          </div>
        ))}
      </div>
    </section>
  )
}
