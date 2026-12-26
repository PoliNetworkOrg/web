import type { ReactNode } from "react"
import { useFormatter, useLocale, useTranslations } from "use-intl"
import { Glass } from "@/components/glass"
import { CONTAINER, CONTENT_HERO, CONTENT_MAIN } from "@/components/layout/page"
import { Link } from "@/components/link"
import { Hero } from "@/components/ui/hero"
import { cn } from "@/lib/utils"

/** The day the text was last changed: update it with the text, the page shows it in the visitor's language */
const UPDATED = new Date("2026-12-26T12:00:00+01:00")

/** In the order of the text, which refers to them by number (Section 8): the ids are the old site's anchors */
const SECTIONS = [
  { key: "controller", id: "titolare" },
  { key: "data", id: "dati" },
  { key: "purposes", id: "finalita" },
  { key: "automated", id: "decisioni-automatizzate" },
  { key: "retention", id: "conservazione" },
  { key: "recipients", id: "destinatari" },
  { key: "cookies", id: "cookie" },
  { key: "rights", id: "diritti" },
  { key: "minors", id: "minori" },
  { key: "changes", id: "modifiche" },
] as const

type SectionKey = (typeof SECTIONS)[number]["key"]

const sectionId = (key: SectionKey) => SECTIONS.find((section) => section.key === key)?.id ?? key

const ACCENT = "text-blue-secondary dark:text-sky-300"
const LINK =
  "rounded-sm text-blue-secondary underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-blue-secondary dark:text-sky-300"

const external = (href: string) => (chunks: ReactNode) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className={LINK}>
    {chunks}
  </a>
)
const internal = (href: string) => (chunks: ReactNode) => (
  <Link href={href} className={LINK}>
    {chunks}
  </Link>
)
const mail = (address: string) => (chunks: ReactNode) => (
  <a href={`mailto:${address}`} className={LINK}>
    {chunks}
  </a>
)
const section = (key: SectionKey) => (chunks: ReactNode) => (
  <a href={`#${sectionId(key)}`} className={LINK}>
    {chunks}
  </a>
)

/** Every tag the messages of the policy use */
const TAGS = {
  b: (chunks: ReactNode) => <strong className="font-semibold">{chunks}</strong>,
  i: (chunks: ReactNode) => <em>{chunks}</em>,
  site: internal("/"),
  page: internal("/privacy"),
  auth: external("https://auth.polinetwork.org"),
  admin: external("https://admin.polinetwork.org"),
  aule: external("https://aule.polinetwork.org"),
  polinetcc: external("https://polinet.cc"),
  dpf: external("https://www.dataprivacyframework.gov"),
  garante: external("https://www.garanteprivacy.it"),
  privacyEmail: mail("privacy@polinetwork.org"),
  pec: mail("polinetwork@pec.it"),
  controller: section("controller"),
  automated: section("automated"),
  rights: section("rights"),
}

function List({ children }: { children: ReactNode }) {
  return (
    <ul className="flex list-disc flex-col gap-2 pl-6 marker:text-blue-secondary dark:marker:text-sky-300">
      {children}
    </ul>
  )
}

export function PrivacyPolicy() {
  const t = useTranslations("privacy")
  const format = useFormatter()
  const locale = useLocale()
  type Key = Parameters<typeof t.rich>[0]
  const rich = (key: Key) => t.rich(key, TAGS)
  // A list's items are the keys under `prefix`, in the order given
  const items = (prefix: string, keys: readonly string[]) => (
    <List>
      {keys.map((key) => (
        <li key={key} className="pl-1">
          {rich(`${prefix}.${key}` as Key)}
        </li>
      ))}
    </List>
  )
  const subsection = (number: string, title: string, content: ReactNode) => (
    <div className="flex flex-col gap-4">
      <h3 className="typo-title-large">
        <span className={cn(ACCENT, "mr-2 tabular-nums")}>{number}</span>
        {title}
      </h3>
      {content}
    </div>
  )

  const content: Record<SectionKey, ReactNode> = {
    controller: (
      <>
        <p>{rich("controller.who")}</p>
        <p>{rich("controller.contact")}</p>
      </>
    ),
    data: (
      <>
        {subsection(
          "2.1",
          t("data.account.title"),
          <>
            <p>{rich("data.account.lead")}</p>
            {items("data.account.items", ["profile", "optional", "content"])}
            <p>{rich("data.account.membership")}</p>
            <p>{rich("data.account.visibility")}</p>
          </>
        )}
        {subsection("2.2", t("data.telegram.title"), <p>{rich("data.telegram.body")}</p>)}
        {subsection(
          "2.3",
          t("data.automatic.title"),
          <>
            <p>{rich("data.automatic.lead")}</p>
            {items("data.automatic.items", ["requests", "sessions", "operations", "commands", "logs"])}
            <p>{rich("data.automatic.notCollected")}</p>
          </>
        )}
      </>
    ),
    purposes: (
      <>
        <p>{rich("purposes.lead")}</p>
        {items("purposes.bases", ["contract", "legal", "interest"])}
        <p>{rich("purposes.listLead")}</p>
        {items("purposes.items", ["account", "membership", "security", "moderation", "law", "defence"])}
        <p>{rich("purposes.noMarketing")}</p>
        <p>{rich("purposes.required")}</p>
      </>
    ),
    automated: (
      <>
        <p>{rich("automated.rules")}</p>
        <p>{rich("automated.review")}</p>
      </>
    ),
    retention: (
      <>
        <p>{rich("retention.lead")}</p>
        {items("retention.items", [
          "account",
          "linked",
          "sessions",
          "messages",
          "spam",
          "profiles",
          "moderation",
          "audit",
          "commands",
          "logs",
          "rateLimit",
          "clicks",
          "backups",
        ])}
        <p>{rich("retention.longer")}</p>
        <p>{rich("retention.security")}</p>
      </>
    ),
    recipients: (
      <>
        <p>{rich("recipients.lead")}</p>
        {items("recipients.items", ["volunteers", "processors", "controllers", "authorities"])}
        <p>{rich("recipients.notDisclosed")}</p>
        <p>{rich("recipients.transfers")}</p>
      </>
    ),
    cookies: (
      <>
        <p>{rich("cookies.technical")}</p>
        <p>{rich("cookies.clicks")}</p>
        <p>{rich("cookies.security")}</p>
        <p>{rich("cookies.preferences")}</p>
      </>
    ),
    rights: (
      <>
        <p>{rich("rights.lead")}</p>
        {items("rights.items", ["access", "rectification", "erasure", "restriction", "portability", "review"])}
        <p>{rich("rights.objection")}</p>
        <p>{rich("rights.selfService")}</p>
        <p>{rich("rights.response")}</p>
      </>
    ),
    minors: <p>{rich("minors.body")}</p>,
    changes: <p>{rich("changes.body")}</p>,
  }

  return (
    <main className={CONTENT_MAIN}>
      <section className={cn(CONTAINER, CONTENT_HERO)}>
        <Hero title={t("hero.title")} description={t("hero.description")} />
        <p className="typo-body-large mt-6 text-balance text-center text-text-secondary">
          {t("updated", { date: format.dateTime(UPDATED, { dateStyle: "long" }) })}
        </p>
        {/* The Italian text is the one in force: other languages say so */}
        {locale !== "it" && (
          <p className="typo-body-large mx-auto mt-2 max-w-180 text-balance text-center text-text-secondary">
            {t("translationNote")}
          </p>
        )}
      </section>

      <div className={cn(CONTAINER, "grid gap-12 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-16 xl:gap-24")}>
        {/* Beside the text from lg, following it while it scrolls; above it on smaller screens */}
        <nav aria-labelledby="privacy-contents" className="lg:sticky lg:top-32 lg:self-start">
          <Glass className="rounded-rectangles border-white/50 bg-background-blur p-6">
            <h2 id="privacy-contents" className="typo-title-large">
              {t("contents")}
            </h2>
            <ol className="mt-4 flex flex-col gap-1">
              {SECTIONS.map(({ key, id }, index) => (
                <li key={key}>
                  <a
                    href={`#${id}`}
                    className="typo-body-medium flex gap-3 rounded-sm py-1 text-text-primary outline-none transition-colors hover:text-blue-secondary focus-visible:ring-2 focus-visible:ring-blue-secondary"
                  >
                    <span className={cn(ACCENT, "w-5 shrink-0 text-end tabular-nums")}>{index + 1}</span>
                    {t(`${key}.title`)}
                  </a>
                </li>
              ))}
            </ol>
          </Glass>
        </nav>

        <article className="typo-body-large flex min-w-0 max-w-180 flex-col gap-14 text-pretty text-text-primary">
          <div className="flex flex-col gap-4">
            <p>{rich("intro.lead")}</p>
            {items("intro.services", ["site", "account", "admin", "telegram", "other"])}
          </div>
          {SECTIONS.map(({ key, id }, index) => (
            <section key={key} id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-36 flex-col gap-4">
              <h2 id={`${id}-title`} className="typo-headline-small sm:typo-headline-medium text-balance">
                <span className={cn(ACCENT, "mr-3 tabular-nums")}>{index + 1}</span>
                {t(`${key}.title`)}
              </h2>
              {content[key]}
            </section>
          ))}
        </article>
      </div>
    </main>
  )
}
