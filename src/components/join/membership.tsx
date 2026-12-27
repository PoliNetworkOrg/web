import type { CSSProperties } from "react"
import { useTranslations } from "use-intl"
import membersPhoto from "@/assets/images/join/members.webp?img"
import { highlight } from "@/components/collabora/section"
import { FillLine } from "@/components/fill-line"
import { Image } from "@/components/image"
import { CONTAINER, SECTION_LEAD, SECTION_TITLE } from "@/components/layout/page"
import { Link } from "@/components/link"
import { PhotoShapes } from "@/components/shapes"
import { TimelineTile } from "@/components/timeline-tile"
import { cn } from "@/lib/utils"
import { mailto, membershipSteps } from "./constants"

export function MembershipSection() {
  const t = useTranslations("unisciti.membership")
  const subject = t("emailSubject")
  return (
    <section id="socio" className={cn(CONTAINER, "grid scroll-mt-36 items-start gap-12.5 xl:grid-cols-2 xl:gap-x-20")}>
      <div className="flex min-w-0 flex-col gap-7.5 max-xl:items-center max-xl:text-center xl:col-start-1">
        <h2 className={SECTION_TITLE}>
          <span className="md:hidden">{t("titleShort")}</span>
          <span className="hidden md:inline">{t("title")}</span>
        </h2>
        <div className={cn(SECTION_LEAD, "flex max-w-200 flex-col gap-6.25")}>
          <p>{t.rich("rights", { blue: highlight })}</p>
          <p>{t.rich("openTo", { blue: highlight })}</p>
        </div>
      </div>
      <ol className="flex min-w-0 flex-col xl:col-start-2 xl:row-span-2 xl:row-start-1">
        {membershipSteps.map((step, index) => {
          const href = "email" in step ? mailto(step.email, subject) : "href" in step ? step.href : undefined
          const external = href?.startsWith("https:") ?? false
          const title = "email" in step ? t("steps.email", { email: step.email }) : t(`steps.${step.key}`)
          return (
            <li key={step.key} className="flex min-w-0 items-stretch gap-4 md:gap-6">
              <div className="flex shrink-0 flex-col items-center">
                <TimelineTile className="size-12 md:size-16">
                  <Image
                    src={step.icon}
                    alt=""
                    className="image-icon dark:icon-gradient size-full"
                    style={{ "--icon": `url("${step.icon.src}")` } as CSSProperties}
                  />
                </TimelineTile>
                {index < membershipSteps.length - 1 && (
                  // Fills down toward the next step as it comes into view
                  <FillLine
                    direction="down"
                    step={index}
                    steps={membershipSteps.length - 1}
                    className="my-2 min-h-6 w-1 flex-1"
                    fillClassName="bg-linear-to-b from-blue-secondary to-blue-primary dark:to-blue-secondary"
                  />
                )}
              </div>
              <div
                className={cn(
                  "flex min-w-0 flex-col gap-3 pt-2 md:pt-3",
                  index < membershipSteps.length - 1 && "pb-10"
                )}
              >
                <h3 className="typo-headline-extrasmall sm:typo-title-large text-pretty text-blue-secondary">
                  {href ? (
                    <Link
                      href={href}
                      target={external ? "_blank" : undefined}
                      rel={external ? "noopener noreferrer" : undefined}
                      // No underline: the link brightens on hover like the site's other blue text
                      className="rounded-sm outline-none transition-colors hover:text-blue-primary focus-visible:ring-2 focus-visible:ring-blue-secondary"
                    >
                      {title}
                    </Link>
                  ) : (
                    title
                  )}
                </h3>
                {step.key === "email" && (
                  <ul className="typo-body-medium sm:typo-body-large list-disc space-y-1 text-pretty pl-5">
                    <li>{t("emailTips.address")}</li>
                    <li>{t("emailTips.subject", { subject })}</li>
                    <li>{t("emailTips.details")}</li>
                    <li>{t("emailTips.roles")}</li>
                  </ul>
                )}
                {step.key === "wait" && (
                  <p className="typo-body-medium sm:typo-body-large text-pretty">{t("admission")}</p>
                )}
              </div>
            </li>
          )
        })}
      </ol>
      <div className="relative aspect-[642/312] w-full min-w-0 xl:col-start-1 xl:row-start-2">
        <div className="absolute inset-0 overflow-hidden rounded-rectangles">
          <Image
            src={membersPhoto}
            alt={t("photoAlt")}
            fill
            sizes="(min-width: 1280px) 40vw, 100vw"
            // The box is wider than the photo: the crop keeps the whole group, from the back row's heads to the feet
            className="object-cover object-[center_85%]"
          />
        </div>
        <PhotoShapes
          desktop={{
            width: 642,
            height: 312,
            shapes: [
              { variant: "small-blue", x: 593.712, y: 189, w: 312, h: 312, matrix: [0.9403, -0.3404, 0.3404, 0.9403] },
              {
                variant: "small-blue",
                x: -35.053,
                y: 60.843,
                w: 372.538,
                h: 372.538,
                matrix: [0.9403, -0.3404, 0.3404, 0.9403],
              },
              {
                variant: "looper",
                x: 89.691,
                y: 137.058,
                w: 718.112,
                h: 695.96,
                matrix: [0.2588, -0.9659, -0.9659, -0.2588],
              },
            ],
          }}
          mobile={{
            width: 354,
            height: 172,
            shapes: [
              {
                variant: "small-blue",
                x: 313.296,
                y: 140.296,
                w: 148.818,
                h: 148.818,
                matrix: [0.9403, -0.3404, 0.3404, 0.9403],
              },
              {
                variant: "small-blue",
                x: -6.214,
                y: 24.787,
                w: 177.693,
                h: 177.693,
                matrix: [0.9403, -0.3404, 0.3404, 0.9403],
              },
              {
                variant: "looper",
                x: 39.651,
                y: 77.385,
                w: 342.525,
                h: 331.959,
                matrix: [0.2588, -0.9659, -0.9659, -0.2588],
              },
            ],
          }}
        />
      </div>
    </section>
  )
}
