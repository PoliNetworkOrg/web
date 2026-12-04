import { useEffect, useState } from "react"
import { FaWhatsapp } from "react-icons/fa"
import { FiSearch } from "react-icons/fi"
import { LiaTelegramPlane } from "react-icons/lia"
import { useTranslations } from "use-intl"
import { Link } from "@/components/link"
import { Input } from "@/components/ui/input"
import { searchGroupsFn } from "@/queries/functions"
import type { ApiOutput } from "@/types"
import { FloatingGlass, GLASS_LAYER } from "../glass"
import { Spinner } from "../spinner"

const PLATFORM_ICON = { tg: LiaTelegramPlane, wa: FaWhatsapp }
const PLATFORM_LABEL = { tg: "Telegram", wa: "WhatsApp" }

const resultClass =
  "block w-full text-start outline-none transition-colors hover:glass-glow focus-visible:glass-glow focus-visible:ring-2 focus-visible:ring-blue-secondary focus-visible:ring-inset"

export type SearchGroup = ApiOutput["groups"]["search"]["search"]["groups"][number] & { link: string }

export function GroupSearch({ onSelect }: { onSelect?: (group: SearchGroup) => void }) {
  const t = useTranslations("home.search")
  const [query, setQuery] = useState("")
  const term = query.trim()
  const [result, setResult] = useState<{ term: string; groups: SearchGroup[] | null } | null>(null)
  const current = result?.term === term ? result : null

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

  return (
    <div className="relative w-full max-w-lg">
      <Input
        icon={<FiSearch className="h-5 w-5" />}
        type="text"
        placeholder={t("placeholder")}
        aria-label={t("placeholder")}
        containerClassName="w-full"
        className="typo-body-medium"
        value={query}
        onChange={(e) => {
          if (e.target.value.trim() !== term) setResult(null)
          setQuery(e.target.value)
        }}
      />

      {term && (
        <FloatingGlass
          layer={GLASS_LAYER.page}
          className="absolute top-15 z-20 grid w-full animate-content-enter rounded-xl"
        >
          {/* The list clips the rows, not the glass: a clipped glass would lose its shadow */}
          <div className="max-h-70 overflow-y-auto rounded-[inherit]">
            {current?.groups?.length ? (
              current.groups.map((g) => {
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
              })
            ) : (
              <div className="flex h-12 items-center justify-center px-4">
                {!current ? (
                  <Spinner className="fill-blue-primary text-blue-primary/20" />
                ) : current.groups === null ? (
                  t("unavailable")
                ) : (
                  t("noResults")
                )}
              </div>
            )}
          </div>
        </FloatingGlass>
      )}
    </div>
  )
}
