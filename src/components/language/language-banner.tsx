import { useEffect, useState } from "react"
import { useLocale } from "use-intl"
import { Glass } from "@/components/glass"
import { Button } from "@/components/ui/button"
import type { Locale } from "@/i18n/config"
import { browserLocale, savedLocale, savePreferredLocale } from "@/i18n/preference"
import { IN_OWN_LANGUAGE } from "./constants"
import { followLanguageLink, useLanguageHref } from "./use-language-href"

/**
 * Suggests the other language when the visitor prefers it: the one they chose before or, if they never chose, their
 * browser's. It never switches by itself, so a shared link always opens in the language it was shared in, and it is
 * decided in the browser only, so the page stays the same for everyone and can be cached by its URL. Staying in the
 * page's language is a choice too: the banner doesn't come back.
 */
export function LanguageBanner() {
  const current = useLocale()
  const [suggested, setSuggested] = useState<Locale | null>(null)

  useEffect(() => {
    const preferred = savedLocale() ?? browserLocale()
    setSuggested(preferred === current ? null : preferred)
  }, [current])

  if (!suggested) return null
  return (
    <Suggestion
      locale={suggested}
      onStay={() => {
        savePreferredLocale(current)
        setSuggested(null)
      }}
    />
  )
}

function Suggestion({ locale, onStay }: { locale: Locale; onStay: () => void }) {
  const href = useLanguageHref(locale)
  const copy = IN_OWN_LANGUAGE[locale]
  return (
    <aside
      lang={locale}
      aria-label={copy.banner}
      className="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] z-30 mx-auto w-fit max-w-[calc(100%-max(1rem,env(safe-area-inset-left))-max(1rem,env(safe-area-inset-right)))] animate-fade-in"
    >
      <Glass
        frosted
        className="flex flex-col items-center gap-3 rounded-3xl border-edge/60 bg-background-blur px-5 py-4 shadow-lg backdrop-blur-xl sm:flex-row sm:gap-5"
      >
        <p className="typo-body-medium text-center text-text-primary sm:text-left">{copy.banner}</p>
        <div className="flex shrink-0 items-center gap-2">
          <Button asChild variant="primary" size="sm">
            <a href={href} hrefLang={locale} onClick={(event) => followLanguageLink(event, locale)}>
              {copy.switch}
            </a>
          </Button>
          <Button variant="secondary" size="sm" onClick={onStay}>
            {copy.stay}
          </Button>
        </div>
      </Glass>
    </aside>
  )
}
