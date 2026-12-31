import { useTranslations } from "use-intl"
import { Image } from "@/components/image"
import type { BoardMember } from "@/components/storia/constants"
import { Card, CardContent } from "@/components/ui/card"
import { usePeopleText } from "@/lib/people"
import { cn } from "@/lib/utils"

/** "Matteo Zenti" → "MZ": the first and last name's initials */
function initials(name: string) {
  const words = name.trim().split(/\s+/)
  return `${words[0]?.[0] ?? ""}${words.length > 1 ? (words.at(-1)?.[0] ?? "") : ""}`.toUpperCase()
}

/** A Direttivo member's portrait, with name and role over a gradient. With a LinkedIn profile, the card links to it. */
export function BoardMemberCard({
  member,
  sizes,
  className,
}: {
  member: BoardMember
  sizes: string
  className?: string
}) {
  const t = useTranslations("struttura.boardMember")
  const people = usePeopleText()
  return (
    <Card
      hoverBackground={false}
      className={cn(
        "relative aspect-[223.429/263] h-auto w-full max-w-56 rounded-rectangles border-edge/50 p-0 shadow-sm backdrop-blur-none",
        // Linked portraits react like the site's other clickable cards: they lift their photo and shrink when pressed
        member.linkedin &&
          "transition-transform has-[a:active]:scale-[0.98] has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-blue-secondary [&:has(a:hover)_img]:scale-105",
        className
      )}
    >
      {member.image ? (
        <Image
          src={member.image}
          alt={member.name}
          sizes={sizes}
          className={cn(
            "absolute max-w-none transition-transform duration-(--motion-scene) ease-(--ease-ui-move)",
            member.crop
          )}
        />
      ) : (
        // Until the portrait arrives: the initials, large, on the site's blue gradient, where the face would be
        <div
          aria-hidden
          className="absolute inset-0 flex items-center justify-center bg-linear-to-b from-blue-tertiary/60 to-blue-primary/40 pb-16"
        >
          <span className="typo-display-medium font-poppins text-white/90">{initials(member.name)}</span>
        </div>
      )}
      <div
        aria-hidden
        className="absolute inset-0 bg-linear-to-t from-5% from-blue-secondary/70 to-60% to-transparent dark:from-[5.627%] dark:from-blue-600/24 dark:to-[56.274%]"
      />
      {/* Some portraits have bright clothing or backgrounds behind the caption. */}
      <CardContent className="absolute inset-x-4 bottom-5 text-white dark:[text-shadow:0_1px_2px_#000,0_0_4px_#000]">
        <h3 className="typo-body-large font-poppins">{member.name}</h3>
        {member.role && <p className="typo-body-small">{people.role(member.role)}</p>}
      </CardContent>
      {member.linkedin && (
        <a
          href={member.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute inset-0 z-10 outline-none"
        >
          <span className="sr-only">{t("linkedin", { name: member.name })}</span>
        </a>
      )}
    </Card>
  )
}
