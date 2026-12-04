import type { ReactNode } from "react"
import { FiArrowUpRight, FiFacebook, FiGithub, FiInstagram, FiLinkedin, FiMessageSquare } from "react-icons/fi"
import { useLocale, useTranslations } from "use-intl"
import discord from "@/assets/icons/discord.svg?img"
import telegram from "@/assets/icons/telegram.svg?img"
import { CardMultipleIcons } from "@/components/card-multiple-icons"
import { Glass } from "@/components/glass"
import { Image } from "@/components/image"
import { LanguageList } from "@/components/language/language-switch"
import { CONTAINER, SECTION_TITLE } from "@/components/layout/page"
import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"
import { documentsHref } from "@/lib/documents"
import { cn } from "@/lib/utils"

const socials: { label: string; href: string; icon: ReactNode }[] = [
  { label: "Telegram", href: "https://t.me/polinetwork", icon: <Image src={telegram} alt="" className="size-6" /> },
  { label: "Instagram", href: "https://instagram.com/polinetwork_", icon: <FiInstagram /> },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/polinetwork", icon: <FiLinkedin /> },
  { label: "Facebook", href: "https://www.facebook.com/PolitecnicoDiMilanoNetwork", icon: <FiFacebook /> },
  // The Discord glyph has its own padding: at 28px it matches the others
  { label: "Discord", href: "https://discord.gg/Fp7ZHcC", icon: <Image src={discord} alt="" className="size-7" /> },
  { label: "GitHub", href: "https://github.com/PoliNetworkOrg", icon: <FiGithub /> },
]

const legal = [
  { label: "documentsLabel", title: "documents", href: documentsHref },
  { label: "privacyLabel", title: "privacy", href: "/privacy" },
  // Hidden until /termini-e-condizioni has a page and its text is approved
  // { label: "termsLabel", title: "terms", href: "/termini-e-condizioni" },
] as const

const emails = [
  { label: "events", email: "events@polinetwork.org" },
  { label: "questions", email: "direttivo@polinetwork.org" },
] as const

const TAX_CODE = "97927490157"

const HEADING = "typo-headline-extrasmall text-text-primary"
// Links turn blue on hover, never underlined, like the rest of the site
const LINK =
  "rounded-sm outline-none transition-colors hover:text-blue-secondary focus-visible:ring-2 focus-visible:ring-blue-secondary focus-visible:ring-offset-2"

function FooterLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  const external = !href.startsWith("/")
  return external ? (
    // Inline arrow: when the label wraps, it follows the last word
    <a href={href} target="_blank" rel="noopener noreferrer" className={cn(LINK, className)}>
      {children}
      <FiArrowUpRight className="ml-1 inline size-4 align-[-0.125em]" aria-hidden />
    </a>
  ) : (
    <Link href={href} className={cn(LINK, className)}>
      {children}
    </Link>
  )
}

export function Footer() {
  const t = useTranslations("footer")
  // English pages keep the site's English sign-offs as they are; Italian ones mark them as English for screen readers
  const english = useLocale() === "en" ? undefined : "en"
  return (
    <footer className={cn(CONTAINER, "pt-8 pb-6 md:pt-12 md:pb-8")}>
      <Glass className="rounded-[32px] border-white/60 bg-background-blur px-4 py-8 backdrop-blur-xl sm:rounded-[36px] sm:px-10 sm:py-10 md:rounded-[48px] md:px-14 md:py-12">
        <div className="flex flex-col items-center gap-6">
          <h2 lang={english} className={cn(SECTION_TITLE, "text-center")}>
            {t("keepInTouch")}
          </h2>
          <CardMultipleIcons
            icons={socials.map(({ label, href, icon }) => (
              // 36px targets below sm keep the row whole at 320px
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="hover:glass-glow flex size-9 items-center justify-center rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-blue-secondary sm:size-10"
              >
                {icon}
              </a>
            ))}
          />
        </div>

        {/* Centred on phones, the two lists side by side from sm and the 5x1000 last. From md, two columns: "Legale" and the
            5x1000 on the left, "Talk with us" and the actions on the right. "Talk with us" spans two rows, so the 5x1000
            starts right under the shorter "Legale" list instead of below the longer contacts */}
        <div className="mx-auto mt-10 grid max-w-6xl gap-x-10 gap-y-10 text-center sm:grid-cols-2 md:mt-12 md:gap-x-16 md:gap-y-10 md:text-left lg:grid-cols-12">
          {/* Same shape as "Talk with us" on the other side */}
          <section
            aria-labelledby="footer-legal"
            className="flex flex-col items-center gap-5 md:row-start-1 md:items-start lg:col-span-6"
          >
            <h3 id="footer-legal" className={HEADING}>
              {t("legal.title")}
            </h3>
            <dl className="flex flex-col gap-4">
              {legal.map(({ label, title, href }) => (
                <div key={title} className="flex flex-col gap-0.5">
                  <dt className="typo-body-medium text-slate-600">{t(`legal.${label}`)}</dt>
                  <dd className="typo-body-large text-text-primary">
                    <FooterLink href={href}>{t(`legal.${title}`)}</FooterLink>
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section
            aria-labelledby="footer-contacts"
            className="flex flex-col items-center gap-5 md:row-span-2 md:row-start-1 md:items-start lg:col-span-5 lg:col-start-8"
          >
            <h3 id="footer-contacts" lang={english} className={HEADING}>
              {t("contacts.title")}
            </h3>
            <dl className="flex flex-col gap-4">
              {emails.map(({ label, email }) => (
                <div key={email} className="flex flex-col gap-0.5">
                  <dt className="typo-body-medium text-slate-600">{t(`contacts.${label}`)}</dt>
                  <dd className="typo-body-large text-text-primary">
                    <a href={`mailto:${email}`} className={LINK}>
                      {email}
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <div className="grid gap-8 sm:col-span-2 sm:grid-cols-2 md:col-span-1 md:col-start-2 md:row-start-3 md:grid-cols-1 lg:col-span-5 lg:col-start-8 xl:grid-cols-2">
            <div className="flex flex-col items-center gap-4 md:items-start">
              <h3 className={HEADING}>{t("join.title")}</h3>
              <Button variant="primary" size="lg" className="mt-auto" asChild>
                <Link href="/unisciti">{t("join.cta")}</Link>
              </Button>
            </div>
            <div className="flex flex-col items-center gap-4 md:items-start">
              <h3 className={HEADING}>{t("report.title")}</h3>
              <Button variant="tertiary" size="lg" className="mt-auto" asChild>
                <Link href="/segnala-problema">
                  <FiMessageSquare aria-hidden="true" />
                  {t("report.cta")}
                </Link>
              </Button>
            </div>
          </div>

          {/* A lighter tile, not a second glass layer inside the panel; as wide as its content at every size */}
          <div className="hover:glass-glow relative flex w-fit flex-col items-center gap-1 self-start justify-self-center rounded-rectangles border border-white/70 bg-white/40 px-5 py-4 transition-colors has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-blue-secondary sm:col-span-2 sm:flex-row sm:gap-8 sm:px-8 sm:text-left md:col-span-1 md:col-start-1 md:row-span-2 md:row-start-2 md:flex-col md:items-start md:gap-1 md:justify-self-start lg:col-span-6 lg:flex-row lg:items-center lg:gap-8">
            <p className="typo-headline-large sm:typo-display-small bg-linear-to-b from-blue-secondary to-blue-primary bg-clip-text text-transparent">
              5x1000
            </p>
            <div className="flex flex-col gap-0.5">
              <Link
                href="/noi#sostienici"
                className="typo-title-large text-text-primary outline-none after:absolute after:inset-0 after:content-['']"
              >
                {t("support.cta")}
              </Link>
              <p className="typo-body-medium whitespace-nowrap text-slate-600 tabular-nums">
                {t("support.taxCode", { code: TAX_CODE })}
              </p>
            </div>
          </div>
        </div>

        {/* slate-600 rather than text-secondary (slate-500, 4.3:1 on the page background) so the small print passes AA */}
        <div className="typo-body-small md:typo-body-medium mx-auto mt-10 flex max-w-6xl flex-col items-center gap-1 text-slate-600 sm:flex-row sm:justify-between md:mt-12">
          {/* The server's year and the visitor's can differ for a few hours around New Year: either is fine */}
          <p suppressHydrationWarning>{t("copyright", { year: String(new Date().getFullYear()) })}</p>
          <LanguageList className="order-last sm:order-none" />
          <p lang={english}>{t("rights")}</p>
        </div>
      </Glass>
    </footer>
  )
}
