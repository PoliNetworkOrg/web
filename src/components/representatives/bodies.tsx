import { useTranslations } from "use-intl"
import AccordionList from "@/components/accordion-list"
import { bodies, campuses, LISTS, type Member } from "./constants"

const NAME = "typo-title-medium wrap-break-word block text-text-primary"
const DETAIL = "typo-label-medium wrap-break-word mt-0.5 block text-blue-secondary uppercase dark:text-sky-300"
const ITEM = "min-w-0 pl-0.5 marker:text-blue-secondary dark:marker:text-sky-300"
const LIST = "grid list-disc gap-x-6 gap-y-4 pl-4 sm:grid-cols-2 lg:grid-cols-3"

/** Names with the list they were elected on, as the credits of /ringraziamenti show a name and what it did */
function MemberList({ members }: { members: Member[] }) {
  return (
    <ul className={LIST}>
      {members.map((member) => (
        <li key={member.name} className={ITEM}>
          <span className={NAME}>{member.name}</span>
          <span className={DETAIL}>{LISTS[member.list]}</span>
        </li>
      ))}
    </ul>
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
      contentClassName="max-w-none"
      items={[
        ...bodies.map((body) => ({
          value: body.key,
          trigger: t(`bodies.names.${body.key}`),
          content: <MemberList members={body.members} />,
        })),
        {
          value: "campuses",
          trigger: t("campuses.title"),
          content: (
            <ul className={LIST}>
              {campuses.map((campus) => (
                <li key={campus.key} className={ITEM}>
                  <span className={NAME}>{campus.people.join(", ")}</span>
                  <span className={DETAIL}>{t(`campuses.names.${campus.key}`)}</span>
                </li>
              ))}
            </ul>
          ),
        },
      ]}
    />
  )
}
