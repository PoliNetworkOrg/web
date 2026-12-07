import type { ReactNode } from "react"
import { useTranslations } from "use-intl"
import logo from "@/assets/images/logo.png?img"
import { Image } from "@/components/image"
import { cn } from "@/lib/utils"
import { POLINETWORK_ADMINS } from "./constants"

/**
 * An email written out in blue, which writes to it, cut short where the column is narrow. Screen readers hear whom it
 * writes to: `name`'s, or what `label` says for a mailbox that is no one's.
 */
export function EmailLink({
  email,
  name,
  label,
  className,
}: {
  email: string
  name?: string
  label?: string
  className?: string
}) {
  const t = useTranslations("rappresentanti")
  return (
    <a
      href={`mailto:${email}`}
      aria-label={label ?? t("personEmailLabel", { name: name ?? email, email })}
      title={email}
      className={cn(
        "typo-label-medium block max-w-full truncate rounded-sm text-blue-secondary decoration-1 underline-offset-4 outline-none transition-colors duration-200 hover:text-blue-primary hover:underline focus-visible:underline focus-visible:ring-2 focus-visible:ring-blue-secondary dark:text-sky-300",
        className
      )}
    >
      {email}
    </a>
  )
}

/**
 * What stands before a name: the PoliNetwork logo for one of our admins, nothing on hover, its meaning only for screen
 * readers; a white dot ringed in light blue, as large, for everyone else, so the names line up.
 */
export function Marker({ name }: { name: string }) {
  const t = useTranslations("rappresentanti")
  if (!POLINETWORK_ADMINS.has(name))
    return (
      // A white dot ringed in light blue, as large as the logo, so the names line up
      <span
        aria-hidden
        className="size-4 shrink-0 rounded-full border-2 border-blue-primary/60 bg-white dark:border-sky-300/50 dark:bg-transparent"
      />
    )
  return (
    <span className="flex size-4 shrink-0">
      <Image src={logo} alt="" width={16} height={16} />
      <span className="sr-only">{t("admin")}</span>
    </span>
  )
}

/** What the logo before a name means, read once at the top of the page: a light blue pill, in blue */
export function AdminLegend({ className }: { className?: string }) {
  const t = useTranslations("rappresentanti")
  return (
    <p
      className={cn(
        "typo-label-large flex w-fit items-center gap-2.5 rounded-full border border-blue-primary/30 bg-white/60 px-4 py-2 text-blue-secondary backdrop-blur-sm dark:border-sky-300/30 dark:bg-white/5 dark:text-sky-300",
        className
      )}
    >
      <Image src={logo} alt="" width={20} height={20} className="size-5 shrink-0" />
      {t("admin")}
    </p>
  )
}

/**
 * A body's or a council's people in as many columns as fit, PoliNetwork's admins first. Each item puts the `Marker`
 * on its name's line itself, centred on it.
 */
export function PeopleList<T extends { name: string }>({
  people,
  item,
}: {
  people: T[]
  item: (person: T) => ReactNode
}) {
  const sorted = [
    ...people.filter((person) => POLINETWORK_ADMINS.has(person.name)),
    ...people.filter((person) => !POLINETWORK_ADMINS.has(person.name)),
  ]
  return (
    <ul className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
      {sorted.map((person) => (
        <li key={person.name} className="min-w-0">
          {item(person)}
        </li>
      ))}
    </ul>
  )
}
