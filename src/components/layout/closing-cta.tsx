import type { ReactNode } from "react"
import { CONTAINER, SECTION_LEAD, SECTION_TITLE_TYPE } from "@/components/layout/page"
import { RevealGroup } from "@/components/reveal"
import { cn } from "@/lib/utils"

/** The centred call to action that closes a page: title, a short lead and one button. */
export function ClosingCta({ title, lead, action }: { title: ReactNode; lead: ReactNode; action: ReactNode }) {
  // No padding of its own: it sits in the page's rhythm, the same distance from the sections around it as they are
  return (
    <RevealGroup as="section" className={cn(CONTAINER, "flex flex-col items-center gap-8 text-center")}>
      <h2 className={cn(SECTION_TITLE_TYPE, "max-w-200 text-gradient-blue")}>{title}</h2>
      <p className={cn(SECTION_LEAD, "max-w-200 text-balance")}>{lead}</p>
      {action}
    </RevealGroup>
  )
}
