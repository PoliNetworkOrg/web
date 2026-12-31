import { useEffect, useState } from "react"
import { FiCheck, FiShare2 } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { Button } from "@/components/ui/button"

/**
 * Shares the article's short link, or the page's address when it has none: with the phone's own menu where there is one,
 * else by copying it. Computers get the copy even when their browser has a menu, which there offers little more than
 * that.
 */
export function ShareButton({ title, shortUrl }: { title: string; shortUrl: string | null }) {
  const t = useTranslations("blog.share")
  const [copied, setCopied] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timeout = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timeout)
  }, [copied])

  async function share() {
    // Else the address of the article alone, without the section or the campaign it was opened with
    const url = shortUrl ?? window.location.origin + window.location.pathname
    // Missing in some browsers, whatever its type says
    if ("share" in navigator && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, url })
        setFailed(false)
        return
      } catch (error) {
        // The menu was closed without choosing: nothing to do instead
        if (error instanceof DOMException && error.name === "AbortError") return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setFailed(false)
    } catch {
      setCopied(false)
      setFailed(true)
    }
  }

  return (
    // Without JavaScript it could do nothing
    <div className="flex noscript:hidden flex-wrap items-center gap-3">
      <Button variant="secondary" onClick={share}>
        {copied ? <FiCheck aria-hidden className="animate-tick" /> : <FiShare2 aria-hidden />}
        <span aria-live="polite">{copied ? t("copied") : t("label")}</span>
      </Button>
      <output className="typo-body-small text-slate-600 empty:hidden dark:text-slate-300">
        {failed ? t("failed") : ""}
      </output>
    </div>
  )
}
