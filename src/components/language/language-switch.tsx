import { FiGlobe } from "react-icons/fi"
import { useLocale, useTranslations } from "use-intl"
import { LOCALE_NAMES, LOCALES, type Locale } from "@/i18n/config"
import { cn } from "@/lib/utils"
import { IN_OWN_LANGUAGE } from "./constants"
import { followLanguageLink, useLanguageHref } from "./use-language-href"

/**
 * A plain link, not a router one: the other language is another page, loaded in full with its own messages. Its label
 * is in the language it leads to, marked with `lang` so screen readers pronounce it right. Other props pass through, so
 * a menu (Radix's `asChild`) can drive it.
 */
export function LanguageLink({
  locale,
  onClick,
  ...props
}: Omit<React.ComponentProps<"a">, "href" | "hrefLang" | "lang"> & { locale: Locale }) {
  const href = useLanguageHref(locale)
  return (
    <a
      {...props}
      href={href}
      hrefLang={locale}
      lang={locale}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) followLanguageLink(event, locale)
      }}
    />
  )
}

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-blue-secondary"

/** For the desktop header: a globe and the code of the other language (`EN` on Italian pages) */
export function LanguageToggle({ className }: { className?: string }) {
  const current = useLocale()
  const other = LOCALES.find((locale) => locale !== current) ?? current
  return (
    <LanguageLink
      locale={other}
      className={cn(
        "typo-body-medium flex items-center gap-1.5 rounded-full font-red-hat text-text-primary decoration-1 decoration-blue-secondary underline-offset-4 hover:underline focus-visible:ring-offset-4",
        FOCUS,
        className
      )}
    >
      <FiGlobe size={18} aria-hidden />
      <span aria-hidden>{IN_OWN_LANGUAGE[other].short}</span>
      <span className="sr-only">{IN_OWN_LANGUAGE[other].readIn}</span>
    </LanguageLink>
  )
}

/** A labelled list of languages for the mobile menu, with the current language marked. */
export function LanguageList({ className }: { className?: string }) {
  const t = useTranslations("language")
  const current = useLocale()
  return (
    <div className={cn("flex items-center gap-1", className)}>
      <FiGlobe size={18} aria-hidden className="mr-1 shrink-0" />
      <ul aria-label={t("label")} className="flex items-center gap-1">
        {LOCALES.map((locale) => (
          <li key={locale} className="flex items-center gap-1">
            {locale === current ? (
              <span aria-current="true" lang={locale} className="rounded-md px-2 py-1 font-medium text-blue-secondary">
                {LOCALE_NAMES[locale]}
              </span>
            ) : (
              <LanguageLink
                locale={locale}
                className={cn(
                  "hover:glass-glow rounded-md px-2 py-1 transition-colors hover:text-blue-secondary",
                  FOCUS
                )}
              >
                {LOCALE_NAMES[locale]}
              </LanguageLink>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
