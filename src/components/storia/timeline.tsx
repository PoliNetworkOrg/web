import type { ReactNode } from "react"
import { FiCheck, FiClipboard, FiClock, FiUser, FiUserCheck, FiUsers } from "react-icons/fi"
import { useTranslations } from "use-intl"
import telegram from "@/assets/icons/telegram-gradient.svg?img"
import { FillLine } from "@/components/fill-line"
import { Glass } from "@/components/glass"
import type { GradientIconType } from "@/components/gradient-icon"
import { Image } from "@/components/image"
import { CONTAINER, SECTION_LEAD, SECTION_TITLE } from "@/components/layout/page"
import { TimelineTile } from "@/components/timeline-tile"
import { ACTIVE_ADMIN_ESTIMATE } from "@/lib/network-stats"
import { cn } from "@/lib/utils"
import { type Chapter, chapters, milestones } from "./constants"

/** A timeline's tile with a symbol at about half its size */
function IconTile({ icon: Icon, className }: { icon: GradientIconType | string; className?: string }) {
  return (
    <TimelineTile aria-hidden className={className}>
      {typeof Icon === "string" ? (
        <Image src={Icon} alt="" width={32} height={32} className="size-1/2" />
      ) : (
        <Icon className="size-1/2" />
      )}
    </TimelineTile>
  )
}

/** The timelines' lines are 4px `FillLine`s, light blue until they fill with blue from start to end. */

export function Timeline() {
  const t = useTranslations("storia")
  return (
    <section className={`${CONTAINER} flex flex-col gap-8 md:gap-10`}>
      <div className="flex flex-col items-center gap-4 text-center">
        <h2 className={SECTION_TITLE}>{t("timeline.title")}</h2>
        <p className={cn(SECTION_LEAD, "max-w-200 text-balance")}>{t("timeline.lead")}</p>
      </div>

      {/* Drawn like "Il tuo percorso" on /noi: down on phones and tablets, beside the text, following the scroll;
          across from lg, revealing on its own */}
      <ol className="mx-auto flex w-full max-w-160 flex-col lg:grid lg:max-w-none lg:grid-cols-4 lg:gap-6">
        {milestones.map((milestone, index) => {
          const last = index === milestones.length - 1
          return (
            <li
              key={milestone.key}
              className="relative flex min-w-0 items-stretch gap-4 md:gap-6 lg:flex-col lg:items-center"
            >
              <div className="flex shrink-0 flex-col items-center">
                <IconTile icon={milestone.icon} className="lg:timeline-tile-across size-12 md:size-16" />
                {!last && (
                  <FillLine
                    direction="down"
                    className="my-2 min-h-6 w-1 flex-1 lg:hidden"
                    fillClassName="bg-linear-to-b from-blue-secondary to-blue-primary"
                  />
                )}
              </div>
              {!last && (
                <FillLine
                  direction="across"
                  className="absolute top-[1.875rem] left-[calc(50%+2.5rem)] hidden h-1 w-[calc(100%-3.5rem)] lg:block"
                  fillClassName="bg-linear-to-r from-blue-secondary to-blue-primary"
                />
              )}
              <div
                className={cn(
                  "flex min-w-0 flex-col gap-3 pt-2 md:pt-3 lg:items-center lg:pt-0 lg:text-center",
                  !last && "pb-10 lg:pb-0"
                )}
              >
                <h3 className="typo-headline-extrasmall sm:typo-title-large text-blue-secondary">
                  {milestone.year ?? t("today")}
                </h3>
                <p className="typo-body-medium sm:typo-body-large max-w-80 text-pretty lg:max-w-60">
                  {t(`timeline.milestones.${milestone.key}`, { count: ACTIVE_ADMIN_ESTIMATE })}
                </p>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

/** The card beside each chapter: the same glass as the site's other cards. */
function VisualCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <Glass
      className={cn(
        "flex w-full max-w-130 items-center justify-center rounded-rectangles border-edge/50 bg-background-blur p-6 max-md:bg-surface/65 max-md:backdrop-blur-none sm:p-8 dark:max-md:bg-surface/55",
        className
      )}
    >
      {children}
    </Glass>
  )
}

/** A left-to-right sequence of steps, joined by lines. A step shows an icon or a figure, both on a glass tile. */
function Steps({ items }: { items: { label: string; icon?: GradientIconType | string; value?: string }[] }) {
  return (
    // Down on phones, each label beside its tile (four ~55px columns would break the words); across from sm. On phones
    // the tiles are all 48px wide, figures included, so the labels line up
    <ol className="flex w-full flex-col gap-6 sm:flex-row sm:items-start sm:gap-0">
      {items.map((item, index) => (
        <li key={item.label} className="relative flex min-w-0 items-center gap-4 sm:flex-1 sm:flex-col sm:gap-2">
          {index > 0 && (
            // From the previous tile to this one, between them rather than taking room from the labels: down the
            // tiles' middle on phones, across their middle from sm
            <FillLine
              direction="down-then-across-sm"
              joins="previous"
              step={index - 1}
              steps={items.length - 1}
              className="absolute bottom-[calc(100%+0.5rem)] left-[calc(1.5rem-2px)] h-2 w-1 sm:top-[1.625rem] sm:right-[calc(50%+2.25rem)] sm:bottom-auto sm:left-[calc(-50%+2.25rem)] sm:h-1 sm:w-auto"
            />
          )}
          {item.icon ? (
            <IconTile icon={item.icon} className="sm:timeline-tile-across size-12 sm:size-14" />
          ) : (
            <TimelineTile className="typo-title-large sm:timeline-tile-across size-12 px-2 sm:h-14 sm:w-auto sm:min-w-14">
              {item.value}
            </TimelineTile>
          )}
          {/* max-w-full keeps a long word ("rappresentanti") inside its column, where it can hyphenate */}
          <span className="typo-body-medium min-w-0 max-w-full hyphens-auto text-pretty break-words sm:px-1 sm:text-center">
            {item.label}
          </span>
        </li>
      ))}
    </ol>
  )
}

/** Two columns read as "before → after", split by a line. */
function BeforeAfter({ before, after }: { before: { title: string; items: string[] }; after: typeof before }) {
  return (
    <div className="grid w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-x-4 sm:gap-x-6">
      {[before, after].map((column, index) => (
        <div key={column.title} className={cn("flex min-w-0 flex-col gap-2", index === 1 && "col-start-3")}>
          <p className="typo-title-medium text-blue-secondary">{column.title}</p>
          <ul className="typo-body-medium sm:typo-body-large flex flex-col gap-1">
            {column.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
      <FillLine direction="down" className="col-start-2 row-start-1 h-full w-1" />
    </div>
  )
}

const TEAMS_BEFORE = ["events", "hr", "it", "social", "management"] as const
// The teams as they are named on /team
const TEAMS_AFTER = ["it", "designMarketing", "hr", "eventsPartnership"] as const
const ASSOCIATION_BEFORE = ["adminCouncil", "guarantors", "coordination"] as const
const ASSOCIATION_AFTER = ["board", "arbiters", "statute"] as const
const REGISTER = [
  { key: "apsEts", done: true },
  { key: "runts", done: true },
  { key: "albo", done: false },
] as const

/** The card's content beside each chapter */
function ChapterVisual({ chapter }: { chapter: Chapter }) {
  const t = useTranslations("storia.chapters")
  switch (chapter) {
    case "network":
      return (
        <Steps
          items={[
            { icon: telegram.src, label: t("network.steps.firstGroup") },
            { icon: FiUser, label: t("network.steps.firstAdmins") },
            { icon: FiUserCheck, label: t("network.steps.trial") },
            { icon: FiUsers, label: t("network.steps.allCourses") },
          ]}
        />
      )
    case "space":
      return (
        <Steps
          items={[
            { icon: FiClipboard, label: t("space.steps.rules") },
            { icon: FiUserCheck, label: t("space.steps.selectedNews") },
            { icon: FiUsers, label: t("space.steps.independent") },
          ]}
        />
      )
    case "council":
      return (
        <Steps
          items={[
            { value: "5", label: t("council.steps.people") },
            { value: "~25", label: t("council.steps.representatives") },
            { value: "4", label: t("council.steps.compositions") },
          ]}
        />
      )
    case "teams":
      return (
        <BeforeAfter
          before={{
            title: t("teams.before.title"),
            items: TEAMS_BEFORE.map((key) => t(`teams.before.items.${key}`)),
          }}
          after={{ title: t("teams.after.title"), items: TEAMS_AFTER.map((key) => t(`teams.after.items.${key}`)) }}
        />
      )
    case "association":
      return (
        <BeforeAfter
          before={{
            title: t("association.before.title"),
            items: ASSOCIATION_BEFORE.map((key) => t(`association.before.items.${key}`)),
          }}
          after={{
            title: t("association.after.title"),
            items: ASSOCIATION_AFTER.map((key) => t(`association.after.items.${key}`)),
          }}
        />
      )
    case "register":
      return (
        <ul className="flex w-full flex-col gap-4">
          {REGISTER.map((item) => (
            <li key={item.key} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 gap-y-0.5">
              {item.done ? (
                <FiCheck
                  aria-label={t("register.reached")}
                  className="row-span-2 mt-1 size-5 shrink-0 text-blue-secondary"
                />
              ) : (
                <FiClock
                  aria-label={t("register.notReached")}
                  className="row-span-2 mt-1 size-5 shrink-0 text-text-secondary"
                />
              )}
              <span className="typo-title-medium text-pretty">{t(`register.items.${item.key}.title`)}</span>
              <span className="typo-body-medium sm:typo-body-large text-pretty text-text-secondary">
                {t(`register.items.${item.key}.status`)}
              </span>
            </li>
          ))}
        </ul>
      )
  }
}

export function Chapters() {
  const t = useTranslations("storia.chapters")
  return (
    <section id="capitoli" aria-label={t("label")} className={`${CONTAINER} scroll-mt-36`}>
      <ol>
        {chapters.map((chapter, index) => (
          <li
            id={`capitolo-${index + 1}`}
            key={chapter}
            className="relative grid scroll-mt-36 grid-cols-[3rem_minmax(0,1fr)] gap-x-4 pb-16 last:pb-0 sm:pb-24 md:grid-cols-[4rem_minmax(0,1fr)] md:gap-x-6 xl:grid-cols-[4rem_minmax(0,7fr)_minmax(0,5fr)] xl:gap-x-16"
          >
            {/* The line runs down from 8px under this chapter's number to 8px above the next one's */}
            {index < chapters.length - 1 && (
              <FillLine
                direction="down"
                className="absolute top-14 bottom-2 left-[calc(1.5rem-2px)] w-1 md:top-18 md:left-[calc(2rem-2px)]"
                fillClassName="bg-linear-to-b from-blue-secondary to-blue-primary"
              />
            )}
            {/* The chapter's number in the timelines' tile */}
            <TimelineTile aria-hidden className="typo-title-large size-12 tabular-nums md:size-16">
              {String(index + 1).padStart(2, "0")}
            </TimelineTile>
            <div className="flex min-w-0 flex-col gap-3 pt-2 md:pt-3">
              <h2 className="typo-headline-medium lg:typo-display-small text-balance">{t(`${chapter}.title`)}</h2>
              <p className={cn(SECTION_LEAD, "text-blue-secondary")}>{t(`${chapter}.subtitle`)}</p>
              <p className={cn(SECTION_LEAD, "mt-2 max-w-170")}>{t(`${chapter}.description`)}</p>
            </div>
            <div className="col-start-2 mt-10 flex min-w-0 xl:col-start-3 xl:mt-0 xl:items-center xl:justify-center">
              <VisualCard>
                <ChapterVisual chapter={chapter} />
              </VisualCard>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
