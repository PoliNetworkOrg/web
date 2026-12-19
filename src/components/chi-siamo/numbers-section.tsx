import { animate, useInView } from "motion/react"
import { useEffect, useRef, useState } from "react"
import { FiBook, FiBookOpen, FiHeadphones, FiSend, FiUser, FiUsers } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { GradientIcon } from "@/components/gradient-icon"
import { CONTAINER, SECTION_LEAD, SECTION_TITLE } from "@/components/layout/page"
import { PeekCarousel } from "@/components/peek-carousel"
import { Card } from "@/components/ui/card"
import { ACTIVE_ADMIN_ESTIMATE } from "@/lib/network-stats"
import { useReducedMotion } from "@/utils/motion"

const stats = [
  { key: "groups", value: "500+", icon: FiSend },
  { key: "programmes", value: "30+", icon: FiBook },
  { key: "students", value: "45k+", icon: FiUser },
  { key: "admins", value: `≈${ACTIVE_ADMIN_ESTIMATE}`, icon: FiUsers },
  { key: "teams", value: "4", icon: FiHeadphones },
  { key: "openSource", value: "100%", icon: FiBookOpen },
] as const

/**
 * The figure counts up from 0 every time it scrolls into view. The server renders the final value, so it is right
 * without JavaScript; screen readers always get the final value, not the running count.
 */
function CountUp({ value }: { value: string }) {
  const t = useTranslations("chiSiamo.numbers")
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { amount: 0.6 })
  const reduceMotion = useReducedMotion()
  const [, prefix = "", number = "0", suffix = ""] = value.match(/^(≈?)(\d+)(.*)$/) ?? []
  const target = Number(number)
  const [count, setCount] = useState(target)
  // Whether the figure has been in view yet
  const seen = useRef(false)

  useEffect(() => {
    // Reduced motion: the final value, always (the preference is only known after hydration)
    if (reduceMotion) {
      setCount(target)
      return
    }
    if (!inView) {
      // Ready to count again the next time it comes into view. `inView` also starts false right after hydration:
      // until it has been seen once, a figure already on screen keeps the final value instead of flashing to 0
      const rect = ref.current?.getBoundingClientRect()
      const onScreen =
        rect && rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth
      if (seen.current || !onScreen) setCount(0)
      return
    }
    seen.current = true
    const controls = animate(0, target, {
      duration: 1.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setCount(Math.round(latest)),
    })
    return () => controls.stop()
  }, [inView, reduceMotion, target])

  return (
    <span ref={ref}>
      <span aria-hidden>
        {prefix}
        {count}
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
      <PeekCarousel
        items={stats}
        getKey={(stat) => stat.key}
        render={(stat) => <StatCard stat={stat} />}
        className="md:hidden"
      />
    </section>
  )
}
