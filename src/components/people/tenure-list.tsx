import { type Tenure, usePeopleText } from "@/lib/people"
import { cn } from "@/lib/utils"

/**
 * People in an office, each with the roles they held and when, in as many columns as fit. A role still held reads in
 * blue, like the term in office in `TermList`.
 */
export function TenureList({ tenures, className }: { tenures: Tenure[]; className?: string }) {
  const text = usePeopleText()

  return (
    <ul className={cn("grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4", className)}>
      {tenures.map((tenure) => (
        <li key={tenure.name} className="flex min-w-0 flex-col gap-1">
          <span className="typo-title-medium text-text-primary">{tenure.name}</span>
          <ul className="flex flex-col">
            {tenure.offices.map((office, index) => (
              <li
                // biome-ignore lint/suspicious/noArrayIndexKey: offices are static and never reordered
                key={index}
                className="typo-body-medium text-text-secondary"
              >
                {text.role(office.role ?? "member")}
                {" · "}
                <span
                  className={cn(
                    "tabular-nums",
                    office.current && "bg-linear-to-b from-blue-secondary to-blue-primary bg-clip-text text-transparent"
                  )}
                >
                  {text.period(office)}
                </span>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  )
}
