import { useTranslations } from "use-intl"
import AccordionList from "@/components/accordion-list"
import { CONTAINER, SECTION_LEAD, SECTION_TITLE } from "@/components/layout/page"
import { Link } from "@/components/link"
import { CourseAdmins } from "@/components/people/course-admins"
import { Roster } from "@/components/people/roster"
import { TenureList } from "@/components/people/tenure-list"
import { TermList } from "@/components/people/term-list"
import { RevealGroup } from "@/components/reveal"
import { type Area, arbiters, areas, courseAdmins, founders, guarantors, usePeopleText } from "@/lib/people"

/** Today's teams first, then the areas that ended; within each the people in office are the last row */
function Areas({ items }: { items: Area[] }) {
  const t = useTranslations("storia.people.areas")
  const text = usePeopleText()
  const sorted = [...items.filter((area) => area.teamId), ...items.filter((area) => !area.teamId)]
  return (
    <ul className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
      {sorted.map((area) => (
        <li key={area.key} className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h4 className="typo-title-large text-text-primary">
              {area.teamId ? (
                <Link
                  href={`/team#${area.teamId}`}
                  className="underline-offset-4 hover:text-blue-secondary hover:underline"
                >
                  {text.area(area.key)}
                </Link>
              ) : (
                text.area(area.key)
              )}
            </h4>
            <p className="typo-body-medium text-text-secondary">
              {area.teamId
                ? t("formerly", {
                    names: (area.formerNames ?? [])
                      .map(text.formerName)
                      .reduce((previous, next) => (previous ? t("then", { previous, next }) : next), ""),
                  })
                : area.note
                  ? text.note(area.note)
                  : t("ended")}
            </p>
          </div>
          <TermList terms={area.terms} />
        </li>
      ))}
    </ul>
  )
}

export function HistoricalPeople() {
  const t = useTranslations("storia.people")
  const text = usePeopleText()
  return (
    <RevealGroup
      as="section"
      id="incarichi"
      aria-labelledby="incarichi-title"
      className={`${CONTAINER} flex scroll-mt-36 flex-col gap-8 md:gap-10`}
    >
      <div className="flex max-w-200 flex-col gap-4 max-lg:mx-auto max-lg:items-center max-lg:text-center">
        <h2 id="incarichi-title" className={SECTION_TITLE}>
          {t("title")}
        </h2>
        <p className={SECTION_LEAD}>{t("lead")}</p>
      </div>
      <AccordionList
        contentClassName="max-w-none"
        items={[
          {
            value: "fondatori",
            trigger: t("sections.founders"),
            content: (
              <div className="flex flex-col gap-4">
                <p className="typo-body-medium text-text-secondary">{text.period(founders)}</p>
                <Roster people={founders.people} />
              </div>
            ),
          },
          {
            value: "garanti",
            trigger: t("sections.guarantors"),
            content: <TermList terms={guarantors} />,
          },
          {
            value: "probiviri",
            trigger: t("sections.arbiters"),
            content: <TenureList tenures={arbiters} />,
          },
          {
            value: "dipartimenti",
            trigger: t("sections.areas"),
            content: <Areas items={areas} />,
          },
          {
            value: "capi-admin",
            trigger: t("sections.courseAdmins"),
            content: <CourseAdmins courses={courseAdmins} />,
          },
        ]}
      />
    </RevealGroup>
  )
}
