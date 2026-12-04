import type { ReactNode } from "react"

export function Highlight({ children }: { children: ReactNode }) {
  return <span className="text-blue-secondary">{children}</span>
}

/** The `<blue>` tag of the messages: `t.rich("intro", { blue: highlight })` */
export const highlight = (chunks: ReactNode) => <Highlight>{chunks}</Highlight>
