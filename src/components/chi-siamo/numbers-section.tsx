import { useEffect, useRef } from "react"
import { FiBook, FiBookOpen, FiHeadphones, FiSend, FiUser, FiUsers } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { CardDeck } from "@/components/card-deck"
import { GradientIcon } from "@/components/gradient-icon"
import { CONTAINER, SECTION_LEAD, SECTION_TITLE } from "@/components/layout/page"
import { Card } from "@/components/ui/card"
import { ACTIVE_ADMIN_ESTIMATE } from "@/lib/network-stats"
import { useInView, useReducedMotion } from "@/utils/motion"

const stats = [
  { key: "groups", value: "500+", icon: FiSend },
  { key: "programmes", value: "30+", icon: FiBook },
  { key: "students", value: "45k+", icon: FiUser },
  { key: "admins", value: `≈${ACTIVE_ADMIN_ESTIMATE}`, icon: FiUsers },
  { key: "teams", value: "4", icon: FiHeadphones },
  { key: "openSource", value: "100%", icon: FiBookOpen },
] as const

const COUNT_MS = 650

/**
 * The figure counts up from 0 the first time it scrolls into view, written straight to the page so that nothing renders
 * while it runs. The server renders the final value, so it is right without JavaScript, and a figure already on screen
 * when the page loads stays as it is; screen readers always get the final value, not the running count.
 */
function CountUp({ value }: { value: string }) {
  const t = useTranslations("chiSiamo.numbers")
  const ref = useRef<HTMLSpanElement>(null)
  const figure = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { amount: 0.15, once: true })
  const reduceMotion = useReducedMotion()
  const [, prefix = "", number = "0", suffix = ""] = value.match(/^(≈?)(\d+)(.*)$/) ?? []
  const target = Number(number)

  // Off screen the figure waits at 0
  useEffect(() => {
    const el = figure.current
    if (!el || reduceMotion) return
    const box = el.getBoundingClientRect()
    const onScreen = box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth
    if (onScreen) return
    el.textContent = "0"
    return () => {
      el.textContent = String(target)
    }
  }, [reduceMotion, target])

  useEffect(() => {
    const el = figure.current
    if (!el || reduceMotion || !inView || el.textContent === String(target)) return
    const start = performance.now()
    let frame = requestAnimationFrame(function count(now) {
      const elapsed = Math.min(1, Math.max(0, now - start) / COUNT_MS)
      el.textContent = String(Math.round(target * (1 - (1 - elapsed) ** 4)))
      if (elapsed < 1) frame = requestAnimationFrame(count)
    })
    return () => cancelAnimationFrame(frame)
  }, [inView, reduceMotion, target])

  return (
    <span ref={ref}>
      <span aria-hidden>
        {prefix}
        <span ref={figure}>{number}</span>
        {suffix}
      </span>
      <span className="sr-only">{prefix === "≈" ? t("approximate", { count: target }) : value}</span>
    </span>
  )
}

function StatCard({ stat }: { stat: (typeof stats)[number] }) {
  const t = useTranslations("chiSiamo.numbers.stats")
  return (
    <Card className="h-full w-full flex-row items-center gap-5 p-6">
      <GradientIcon icon={stat.icon} className="size-10 shrink-0" />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="typo-headline-large text-blue-secondary tabular-nums">
          <CountUp value={stat.value} />
        </p>
        <p className="typo-body-large text-pretty">{t(stat.key)}</p>
      </div>
    </Card>
  )
}

export function NumbersSection() {
  const t = useTranslations("chiSiamo.numbers")
  return (
    <section className={`${CONTAINER} flex flex-col gap-10 md:gap-14`}>
      <div className="flex flex-col items-center gap-4 text-center">
        <h2 className={SECTION_TITLE}>{t("title")}</h2>
        <p className={`${SECTION_LEAD} max-w-180 text-balance`}>
          {t.rich("lead", { accent: (chunks) => <span className="text-blue-secondary">{chunks}</span> })}
        </p>
      </div>

      <ul className="hidden gap-6 md:grid md:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <li key={stat.key}>
            <StatCard stat={stat} />
          </li>
        ))}
      </ul>
      <CardDeck
        items={stats}
        getKey={(stat) => stat.key}
        render={(stat) => <StatCard stat={stat} />}
        className="md:hidden"
      />
    </section>
  )
}
