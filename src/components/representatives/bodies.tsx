import { useTranslations } from "use-intl"
import AccordionList from "@/components/accordion-list"
import { cn } from "@/lib/utils"
import { bodies, campuses, LISTS, type Member } from "./constants"
import { Marker, PeopleList } from "./people"

const NAME = "typo-title-medium wrap-break-word block text-text-primary"
// Grey and small: the name is what one reads, the list a detail of it
const DETAIL = "typo-label-small wrap-break-word mt-0.5 block text-text-secondary uppercase"

/**
 * Names with what they stand for underneath (the list they were elected on, or their campus), as the credits of
 * /ringraziamenti show a name and what it did
 */
function NameList<T extends { name: string }>({ people, detail }: { people: T[]; detail: (person: T) => string }) {
  return (
    <PeopleList
      people={people}
      // The marker centred on the name; the detail under the name, past the marker (4) and the gap (2.5)
      item={(person) => (
        <>
          <span className="flex items-center gap-2.5">
            <Marker name={person.name} />
            <span className={NAME}>{person.name}</span>
          </span>
          <span className={cn(DETAIL, "pl-6.5")}>{detail(person)}</span>
        </>
      )}
    />
  )
}

/**
 * The university-wide bodies, then the councils of the campuses outside Milan: closed rows, as the long lists of
 * /storia are, each opening on its members
 */
export function Bodies() {
  const t = useTranslations("rappresentanti")
  return (
    <AccordionList
      className="mx-auto w-full max-w-225"
      // The Academic Senate, the body most students look for, is open from the start
      defaultValue="senate"
      contentClassName="max-w-none"
      items={[
        ...bodies.map((body) => ({
          value: body.key,
          trigger: t(`bodies.names.${body.key}`),
          content: <NameList people={body.members} detail={(member: Member) => LISTS[member.list]} />,
        })),
        {
          value: "campuses",
          trigger: t("campuses.title"),
          content: (
            <NameList
              people={campuses.flatMap((campus) => campus.people.map((name) => ({ name, campus: campus.key })))}
              detail={(person) => t(`campuses.names.${person.campus}`)}
            />
          ),
        },
      ]}
    />
  )
}
