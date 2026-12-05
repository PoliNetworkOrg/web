import { FiMail } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { RevealGroup } from "@/components/reveal"
import { CardCaption } from "../card-caption"
import { CONTAINER, SECTION_LEAD, SECTION_TITLE } from "../layout/page"

const EMAIL = "it@polinetwork.org"

export function Upload() {
  const t = useTranslations("progetti.upload")
  return (
    <RevealGroup as="section" id="proponi" aria-labelledby="proponi-title" className={`${CONTAINER} scroll-mt-32`}>
      {/* The text, with the requirements in it, and the contact card beside it from lg */}
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-16">
        <div className="flex flex-col gap-6 max-lg:items-center max-lg:text-center">
          <h2 id="proponi-title" className={SECTION_TITLE}>
            {t("title")}
          </h2>
          <p className={`${SECTION_LEAD} max-w-2xl`}>
            {t.rich("lead", { highlight: (chunks) => <span className="text-blue-secondary">{chunks}</span> })}
          </p>
        </div>

        <CardCaption
          title={t("contacts")}
          caption={
            <a
              href={`mailto:${EMAIL}`}
              className="typo-body-large flex w-fit items-center gap-2 whitespace-nowrap underline-offset-4 hover:underline focus-visible:underline"
            >
              <FiMail aria-hidden className="shrink-0" /> {EMAIL}
            </a>
          }
          className="h-auto w-full p-6"
        />
      </div>
    </RevealGroup>
  )
}
