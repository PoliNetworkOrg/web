import { motion, useScroll, useSpring, useTransform } from "motion/react"
import type { ReactNode } from "react"
import { useReducedMotion } from "@/utils/motion"

/** A thin bar under the top edge that fills as the page is read */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 })
  const reduceMotion = useReducedMotion()
  if (reduceMotion) return null
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-0 z-100 h-0.75 origin-left bg-linear-to-r from-blue-secondary to-blue-primary"
    />
  )
}

/** Content that drifts up, shrinks a little and fades while the page scrolls away from it, like a hero leaving */
export function ScrollAway({ children, className }: { children: ReactNode; className?: string }) {
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 600], [0, -80])
  const opacity = useTransform(scrollY, [0, 500], [1, 0])
  const scale = useTransform(scrollY, [0, 600], [1, 0.94])
  const reduceMotion = useReducedMotion()
  return (
    <motion.div style={reduceMotion ? undefined : { y, opacity, scale }} className={className}>
      {children}
    </motion.div>
  )
}
