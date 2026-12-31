import { cva, type VariantProps } from "class-variance-authority"
import type { IconType } from "react-icons"
import { FaWhatsapp } from "react-icons/fa"
import { FiFlag } from "react-icons/fi"
import { LiaTelegramPlane } from "react-icons/lia"
import { useTranslations } from "use-intl"
import { ReportFinderDialog } from "@/components/groups/report/finder-dialog"
import { cn } from "@/lib/utils"
import { Card, CardAction, CardTitle } from "./ui/card"

export const cardCourseGroupVariants = cva(
  "@container h-auto w-full min-w-0 px-4 py-3 font-normal leading-6 tracking-[0.03125rem] sm:px-6 sm:py-4",
  {
    variants: {
      secondary: {
        true: "bg-[rgba(148,192,237,0.40)] max-md:bg-[rgba(148,192,237,0.40)] dark:max-md:bg-[rgba(148,192,237,0.40)]",
        false: "",
      },
    },
    defaultVariants: {
      secondary: false,
    },
  }
)

export function CardCourseGroup({
  groupName,
  waJoinUrl,
  waGroupId,
  iconWhatsApp: IconWhatsApp = FaWhatsapp,
  tgJoinUrl,
  tgGroupId,
  iconTelegram: IconTelegram = LiaTelegramPlane,
  secondary = false,
}: {
  groupName: string
  waJoinUrl?: string
  waGroupId?: number
  iconWhatsApp?: IconType
  tgJoinUrl?: string
  tgGroupId?: number
  iconTelegram?: IconType
} & VariantProps<typeof cardCourseGroupVariants>) {
  // The platform buttons are the only links in the row, so they carry the hover state, not the card: like the site's
  // primary buttons, they turn dark blue with a light icon (in the dark theme that blue is light, so the icon stays dark)
  const actionClassName = cn(
    "rounded-full p-2 text-text-accent-lightbg transition-colors group-hover/action:bg-blue-secondary group-hover/action:text-text-accent-darkbg group-focus-visible/action:bg-blue-secondary group-focus-visible/action:text-text-accent-darkbg sm:p-3 dark:group-focus-visible/action:text-text-accent-lightbg dark:group-hover/action:text-text-accent-lightbg",
    secondary ? "bg-[#51A2FF]" : "bg-[#74D4FF]"
  )
  return (
    <Card className={cardCourseGroupVariants({ secondary })}>
      {/* In a card narrower than 20rem the name gets its own line, so it doesn't wrap word by word */}
      <div className="flex min-w-0 @max-xs:flex-col @max-xs:items-start items-center gap-3 sm:gap-5">
        <CardTitle
          gradient={false}
          className="typo-body-large sm:typo-headline-small wrap-break-word min-w-0 grow text-balance"
        >
          {groupName}
        </CardTitle>
        <div className="flex shrink-0 items-center gap-1.5">
          <PlatformAction
            platform="wa"
            platformLabel="WhatsApp"
            joinUrl={waJoinUrl}
            groupId={waGroupId}
            icon={IconWhatsApp}
            groupName={groupName}
            actionClassName={actionClassName}
          />
          <PlatformAction
            platform="tg"
            platformLabel="Telegram"
            joinUrl={tgJoinUrl}
            groupId={tgGroupId}
            icon={IconTelegram}
            groupName={groupName}
            actionClassName={actionClassName}
          />
        </div>
      </div>
    </Card>
  )
}

function PlatformAction({
  platform,
  platformLabel,
  joinUrl,
  groupId,
  icon,
  groupName,
  actionClassName,
}: {
  platform: "wa" | "tg"
  platformLabel: string
  joinUrl?: string
  groupId?: number
  icon: IconType
  groupName: string
  actionClassName: string
}) {
  const t = useTranslations("gruppi.card")
  if (!joinUrl) return null

  return (
    <>
      <a
        href={joinUrl}
        target="_blank"
        rel="noopener noreferrer nofollow"
        aria-label={t("open", { group: groupName, platform: platformLabel })}
        className="group/action rounded-full outline-none focus-visible:ring-2 focus-visible:ring-blue-secondary"
      >
        <CardAction gradient={false} className={actionClassName} icon={icon} iconSize="sm" />
      </a>
      {groupId !== undefined && (
        <ReportFinderDialog
          selectedReport={{ groupId, type: platform, reportType: "broken_link", reportedLink: joinUrl }}
          selectedGroupName={groupName}
          trigger={
            <button
              type="button"
              aria-label={t("reportBroken", { group: groupName, platform: platformLabel })}
              className="rounded-full text-text-secondary outline-none transition-colors hover:text-text-primary focus-visible:ring-2 focus-visible:ring-blue-secondary"
            >
              <CardAction gradient={false} className="p-2 text-current sm:p-3" icon={FiFlag} iconSize="xs" />
            </button>
          }
        />
      )}
    </>
  )
}
