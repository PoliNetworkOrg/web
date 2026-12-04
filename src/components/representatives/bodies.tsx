import { useTranslations } from "use-intl"
import { Glass } from "@/components/glass"
import { bodies, campuses, LISTS, type Member } from "./constants"

const GROUP_TITLE = "typo-title-large text-balance text-blue-secondary uppercase dark:text-sky-300"

/** Names with the list they were elected on, as the credits of /ringraziamenti show a name and what it did */
function MemberList({ members }: { members: Member[] }) {
  return (
    <ul className="grid list-disc gap-x-6 gap-y-4 pl-4 sm:grid-cols-2 lg:grid-cols-3">
      {members.map((member) => (
        <li key={member.name} className="min-w-0 pl-0.5 marker:text-blue-secondary dark:marker:text-sky-300">
          <span className="typo-title-medium wrap-break-word block">{member.name}</span>
          <span className="typo-label-medium wrap-break-word mt-0.5 block text-blue-secondary uppercase dark:text-sky-300">
            {LISTS[member.list]}
          </span>
        </li>
      ))}
    </ul>
  )
}

/** The university-wide bodies, then the councils of the campuses outside Milan, in one glass panel */
export function Bodies() {
  const t = useTranslations("rappresentanti")
  return (
    <Glass className="flex flex-col gap-10 rounded-rectangles border-white/50 bg-background-blur p-6 min-[400px]:p-10">
      {bodies.map((body) => (
        <div key={body.key} className="flex flex-col gap-4">
          <h3 className={GROUP_TITLE}>{t(`bodies.names.${body.key}`)}</h3>
          <MemberList members={body.members} />
        </div>
      ))}
      <div className="flex flex-col gap-4">
        <h3 className={GROUP_TITLE}>{t("campuses.title")}</h3>
        <ul className="grid list-disc gap-x-6 gap-y-4 pl-4 sm:grid-cols-2 lg:grid-cols-4">
          {campuses.map((campus) => (
            <li key={campus.key} className="min-w-0 pl-0.5 marker:text-blue-secondary dark:marker:text-sky-300">
              <span className="typo-title-medium wrap-break-word block">{campus.people.join(", ")}</span>
              <span className="typo-label-medium wrap-break-word mt-0.5 block text-blue-secondary uppercase dark:text-sky-300">
                {t(`campuses.names.${campus.key}`)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Glass>
  )
}
