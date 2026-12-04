import { FiExternalLink, FiMail } from "react-icons/fi"
import { useTranslations } from "use-intl"
import TabsNavigation from "@/components/tabs"
import { Tabs } from "@/components/tabs/tabs"
import { TabsContent } from "@/components/tabs/tabs-content"
import { useEasedHeight } from "@/components/tabs/use-eased-height"
import { type Council, councils, SCHOOL_PAGES, SCHOOLS } from "./constants"

const CONTACT =
  "typo-label-large flex min-w-0 items-center gap-2 rounded-sm text-blue-secondary decoration-1 underline-offset-4 outline-none transition-colors duration-200 hover:text-blue-primary hover:underline focus-visible:underline focus-visible:ring-2 focus-visible:ring-blue-secondary"

/**
 * One card per council, like the course cards of /storia: the course, how many represent it, their names, and at the
 * bottom the mailbox that reaches all of them (or the School's page, where the School gives none).
 */
function CouncilCard({ council }: { council: Council }) {
  const t = useTranslations("rappresentanti.councils")
  const course = t(`names.${council.key}`)
  return (
    <li className="mb-3 flex break-inside-avoid flex-col gap-4 rounded-2xl border border-white/70 bg-white/45 p-4 sm:mb-4 sm:p-5">
      <div className="flex flex-col gap-1">
        <h4 className="typo-title-medium text-balance text-text-primary">{course}</h4>
        <p className="typo-label-medium text-text-secondary uppercase">
          {t("count", { count: council.people.length })}
        </p>
      </div>
      <ul className="flex flex-col gap-1.5">
        {council.people.map((name) => (
          <li key={name} className="typo-body-medium flex items-start gap-3 text-pretty text-text-primary">
            <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-blue-secondary" />
            {name}
          </li>
        ))}
      </ul>
      {council.email ? (
        <a
          href={`mailto:${council.email}`}
          aria-label={t("emailLabel", { course, email: council.email })}
          className={CONTACT}
        >
          <FiMail aria-hidden className="size-4 shrink-0" />
          <span className="truncate">{council.email}</span>
        </a>
      ) : (
        <a
          href={SCHOOL_PAGES[council.school]}
          aria-label={t("noEmailLabel", { course })}
          target="_blank"
          rel="noreferrer"
          className={CONTACT}
        >
          <FiExternalLink aria-hidden className="size-4 shrink-0" />
          <span className="truncate">{t("noEmail")}</span>
        </a>
      )}
    </li>
  )
}

/**
 * The councils by School, one tab each, in alphabetical order. They go from one name to almost forty, so the cards
 * flow in columns rather than rows, and the panels' box eases to each School's height.
 */
export function Councils() {
  const t = useTranslations("rappresentanti")
  const { box, content, onValueChange } = useEasedHeight()
  return (
    <Tabs defaultValue={SCHOOLS[0]} onValueChange={onValueChange} className="gap-6">
      <TabsNavigation items={SCHOOLS.map((value) => ({ value, label: t(`schoolsShort.${value}`) }))} />
      <div ref={box}>
        <div ref={content}>
          {SCHOOLS.map((school) => (
            <TabsContent key={school} value={school} className="flex flex-col gap-6 focus-visible:ring-inset">
              <h3 className="typo-headline-extrasmall text-balance text-text-primary">{t(`schools.${school}`)}</h3>
              <ul className="columns-1 gap-3 sm:columns-2 sm:gap-4 xl:columns-3">
                {councils
                  .filter((council) => council.school === school)
                  .map((council) => ({ council, name: t(`councils.names.${council.key}`) }))
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map(({ council }) => (
                    <CouncilCard key={council.key} council={council} />
                  ))}
              </ul>
            </TabsContent>
          ))}
        </div>
      </div>
    </Tabs>
  )
}
