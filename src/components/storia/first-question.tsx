import type { CSSProperties } from "react"
import { useRef } from "react"
import { useTranslations } from "use-intl"
import telegram from "@/assets/icons/telegram-gradient.svg?img"
import { Glass } from "@/components/glass"
import { Image } from "@/components/image"
import { cn } from "@/lib/utils"
import { useInView } from "@/utils/motion"

/** The question PoliNetwork started from, told as a chat: an illustration, not a real conversation */
const messages = [
  { key: "question", from: "them" },
  { key: "notYet", from: "them" },
  { key: "letsCreate", from: "us" },
] as const

/**
 * Beside "Una domanda semplice, una grande idea": the messages arrive one after the other when the card comes into
 * view, then the first group is born. CSS keyframes, staggered by `--i` (see `.chat-reveal`).
 */
export function FirstQuestion() {
  const t = useTranslations("storia.firstQuestion")
  const list = useRef<HTMLOListElement>(null)
  const shown = useInView(list, { amount: 0.6, once: true })

  return (
    <Glass
      aria-hidden
      className="flex w-full max-w-110 flex-col gap-3 rounded-rectangles border-white/50 bg-background-blur p-5 sm:p-6"
    >
      {/* `data-reveal`: the messages come in by themselves, so the page reveal leaves them alone */}
      <ol ref={list} data-shown={shown || undefined} data-reveal="" className="chat-reveal flex flex-col gap-3">
        {messages.map((message, i) => (
          <li
            key={message.key}
            style={{ "--i": i } as CSSProperties}
            className={cn(
              "typo-body-medium sm:typo-body-large w-fit max-w-[85%] text-pretty rounded-2xl px-4 py-2.5",
              message.from === "them"
                ? "origin-bottom-left rounded-bl-sm border border-white/60 bg-white/70 text-text-primary"
                : "origin-bottom-right self-end rounded-br-sm bg-blue-secondary text-text-accent-darkbg"
            )}
          >
            {t(`messages.${message.key}`)}
          </li>
        ))}
        <li
          style={{ "--i": messages.length } as CSSProperties}
          className="chat-reveal-badge typo-label-large mt-2 flex items-center gap-2 self-center rounded-full border border-white/60 bg-white/60 py-1.5 pr-4 pl-2 text-blue-secondary"
        >
          <Image src={telegram} alt="" width={20} height={20} className="size-5" />
          {t("born")}
        </li>
      </ol>
    </Glass>
  )
}
