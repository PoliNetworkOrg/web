import { useNavigate, useSearch } from "@tanstack/react-router"
import { useTranslations } from "use-intl"
import { ALL, type FilterOption, FilterSelect } from "@/components/wizard/course-filters"

/**
 * The selected option for a search parameter: the first value when repeated. A value with no option (an old link) is
 * ignored by the server, so the select shows "all" too instead of an empty trigger.
 */
const current = (value: unknown, options: FilterOption[]) => {
  const first = Array.isArray(value) ? value[0] : value
  const selected = first === undefined || first === null ? undefined : String(first)
  return options.some((option) => option.value === selected) ? (selected as string) : ALL
}

/** Programme and campus filters, kept in the URL (`?corso=…&sede=…`) so a filtered list can be shared. */
export function AssociationFilters({ programmes, campuses }: { programmes: FilterOption[]; campuses: FilterOption[] }) {
  const t = useTranslations("associazioni.filters")
  const navigate = useNavigate()
  const search: { corso?: unknown; sede?: unknown } = useSearch({ strict: false })

  const update = (key: "corso" | "sede", value: string) =>
    navigate({
      to: ".",
      search: (previous) => ({ ...previous, [key]: value === ALL ? undefined : value }),
      replace: true,
      resetScroll: false,
    })

  return (
    <div className="flex flex-wrap gap-3">
      {programmes.length > 0 && (
        <div className="min-w-48 flex-1 md:w-72 md:flex-none">
          <FilterSelect
            label={t("allProgrammes")}
            value={current(search.corso, programmes)}
            options={programmes}
            onChange={(value) => update("corso", value)}
          />
        </div>
      )}
      {campuses.length > 0 && (
        <div className="min-w-32 flex-1 md:w-56 md:flex-none">
          <FilterSelect
            label={t("allCampuses")}
            value={current(search.sede, campuses)}
            options={campuses}
            onChange={(value) => update("sede", value)}
          />
        </div>
      )}
    </div>
  )
}
