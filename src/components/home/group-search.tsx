import { useEffect, useRef, useState } from "react"
import { FaWhatsapp } from "react-icons/fa"
import { FiSearch } from "react-icons/fi"
import { LiaTelegramPlane } from "react-icons/lia"
import { useTranslations } from "use-intl"
import { Link } from "@/components/link"
import { Input } from "@/components/ui/input"
import { searchGroupsFn } from "@/queries/functions"
import type { ApiOutput } from "@/types"
import { useReducedMotion } from "@/utils/motion"
import { typeExamples } from "@/utils/type-examples"
import { Glass } from "../glass"
import { Spinner } from "../spinner"

const PLATFORM_ICON = { tg: LiaTelegramPlane, wa: FaWhatsapp }
const PLATFORM_LABEL = { tg: "Telegram", wa: "WhatsApp" }

const resultClass =
  "block w-full text-start outline-none transition-colors hover:glass-glow focus-visible:glass-glow focus-visible:ring-2 focus-visible:ring-blue-secondary focus-visible:ring-inset"

export type SearchGroup = ApiOutput["groups"]["search"]["search"]["groups"][number] & { link: string }

/** The light that crosses the home's title reaches its end: the examples start */
const EXAMPLES_DELAY = 1100

export function GroupSearch({
  onSelect,
  showExamples = false,
}: {
  onSelect?: (group: SearchGroup) => void
  /** Types a few searches in the empty field, once per visit */
  showExamples?: boolean
}) {
  const t = useTranslations("home.search")
  const input = useRef<HTMLInputElement>(null)
  const reduceMotion = useReducedMotion()
  const [query, setQuery] = useState("")
  const term = query.trim()
  const [result, setResult] = useState<{ term: string; groups: SearchGroup[] | null } | null>(null)
  const pending = result?.term !== term
  // While the next answer is on its way the last groups stay, dimmed: closing the list at every letter made it flicker
  const groups = result?.groups?.length ? result.groups : null

  useEffect(() => {
    if (!term) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const response = await searchGroupsFn({ data: { query: term, limit: 20 }, signal: controller.signal })
        if (!controller.signal.aborted)
          setResult({ term, groups: response.groups.filter((group): group is SearchGroup => !!group.link) })
      } catch {
        if (!controller.signal.aborted) setResult({ term, groups: null })
      }
    }, 500)
    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [term])

  useEffect(() => {
    if (!showExamples || reduceMotion || !input.current) return
    const examples = [t("examples.programme"), t("examples.school"), t("examples.interest")]
    return typeExamples(input.current, examples, EXAMPLES_DELAY)
  }, [showExamples, reduceMotion, t])

  return (
    <div className="relative w-full max-w-lg">
      <Input
        ref={input}
        icon={<FiSearch className="h-5 w-5" />}
        type="text"
        placeholder={t("placeholder")}
        aria-label={t("placeholder")}
        // While the examples type, the field is as bright as when it is in use
        containerClassName="w-full has-data-examples:border-white has-data-examples:bg-white/70"
        className="typo-body-medium"
        value={query}
        onChange={(e) => {
          if (!e.target.value.trim()) setResult(null)
          setQuery(e.target.value)
        }}
      />

      {term && (
        <Glass className="absolute top-15 z-20 grid w-full animate-content-enter overflow-hidden rounded-xl p-0">
          {groups ? (
            <div className="unfold">
              <div
                aria-busy={pending}
                className="max-h-70 min-h-12 overflow-y-auto transition-opacity aria-busy:opacity-50 aria-busy:delay-(--motion-quick)"
              >
                {groups.map((g) => {
                  const Icon = PLATFORM_ICON[g.type]
                  const content = (
                    <div className="flex items-center justify-start gap-3 px-4 py-3 text-start">
                      <div
                        role="img"
                        aria-label={PLATFORM_LABEL[g.type]}
                        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#74D4FF]"
                      >
                        <Icon className="size-4.5" />
                      </div>
                      {g.title}
                    </div>
                  )

                  return onSelect ? (
                    <button
                      key={`${g.type}:${g.telegramId}`}
                      type="button"
                      className={resultClass}
                      onClick={() => onSelect(g)}
                    >
                      {content}
                    </button>
                  ) : (
                    <Link key={`${g.type}:${g.telegramId}`} href={g.link} target="_blank" className={resultClass}>
                      {content}
                    </Link>
                  )
                })}
              </div>
            </div>
          ) : (
            <div className="flex h-12 items-center justify-center px-4">
              {pending ? (
                <Spinner className="fill-blue-primary text-blue-primary/20" />
              ) : result?.groups === null ? (
                <span role="alert">{t("unavailable")}</span>
              ) : (
                t("noResults")
              )}
            </div>
          )}
        </Glass>
      )}
    </div>
  )
}
