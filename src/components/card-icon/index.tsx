import { Link } from "@tanstack/react-router"
import type { ElementType } from "react"
import { Glass } from "@/components/glass"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { BasicCardMedia } from "./basic-card-media"
import { DescriptionCardMedia } from "./description-card-media"
import { CardHoverBackground } from "./hover-background"
import { InlineCardMedia } from "./inline-card-media"
import type { CardIconProps } from "./types"
import { getAlignmentClasses, getCardPaddingClasses, getContentGapClasses, getTitleSizeClasses } from "./utils"

export function CardIcon(props: CardIconProps) {
  const {
    title,
    badge,
    icon,
    size = "md",
    href,
    rel,
    onClick,
    hoverEffect = Boolean(href || onClick),
    align = "center",
    className,
    titleClassName,
    inlineIcon = "tile",
  } = props
  const description = "description" in props ? props.description : undefined
  const cta = "cta" in props ? props.cta : undefined
  // Internal links go through the router: a plain <a> reloaded the page, redrawing the background and the header
  const Root: ElementType = href ? (href.startsWith("/") ? Link : "a") : onClick ? "button" : "div"
  const isDescriptionCard = Boolean(description)
  const isInlineAligned = align === "inline"
  const isCompactDescriptionCard = isDescriptionCard && size === "compact"
  const { contentClass, textClass, iconWrapClass } = getAlignmentClasses(align, isDescriptionCard)

  return (
    <Glass
      className={cn(
        "w-full overflow-hidden rounded-rectangles border-edge/50 bg-background-blur p-0 text-card-foreground max-md:bg-surface/65 max-md:backdrop-blur-none dark:max-md:bg-surface/55",
        (href || onClick) &&
          "transition-transform has-[>a:active]:scale-[0.98] has-[>button:active]:scale-[0.98] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue-secondary",
        className
      )}
    >
      <Root
        href={href}
        rel={href ? rel : undefined}
        type={onClick && !href ? "button" : undefined}
        onClick={onClick}
        aria-label={onClick && !href ? title : undefined}
        className={cn(
          "group/card relative flex h-full w-full flex-col text-left outline-none",
          (href || onClick) && "press-feedback",
          getCardPaddingClasses(size, isDescriptionCard)
        )}
      >
        {hoverEffect && <CardHoverBackground />}

        {isInlineAligned ? (
          <div className="relative z-10 flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <InlineCardMedia icon={icon} size={size} style={inlineIcon} />
              <h3
                className={cn(
                  getTitleSizeClasses(size),
                  titleClassName,
                  "bg-linear-to-b from-blue-secondary to-blue-primary bg-clip-text text-transparent"
                )}
              >
                {title}
              </h3>
              {badge && <Badge>{badge}</Badge>}
            </div>
            {description && (
              <p className="typo-body-small sm:typo-body-large text-left text-text-primary">{description}</p>
            )}
          </div>
        ) : (
          <div className={cn("relative z-10 flex h-full flex-1 flex-col", getContentGapClasses(size), contentClass)}>
            <div className={cn("flex", iconWrapClass)}>
              {isDescriptionCard ? (
                <DescriptionCardMedia icon={icon} size={size} />
              ) : (
                <BasicCardMedia icon={icon} size={size} />
              )}
            </div>

            <div className={cn("flex flex-col", textClass)}>
              <div
                className={cn(
                  "flex flex-wrap items-center gap-x-3 gap-y-1",
                  !isDescriptionCard && align !== "start" && "justify-center"
                )}
              >
                <h3
                  className={cn(
                    getTitleSizeClasses(size),
                    titleClassName,
                    "bg-linear-to-b from-blue-secondary to-blue-primary bg-clip-text text-transparent",
                    isDescriptionCard || align === "start" ? "text-left" : "text-center"
                  )}
                >
                  {title}
                </h3>
                {badge && <Badge>{badge}</Badge>}
              </div>
              {description && (
                <p
                  className={cn(
                    "text-left text-text-primary",
                    isCompactDescriptionCard ? "typo-body-large max-w-60" : "typo-body-medium max-w-sm"
                  )}
                >
                  {description}
                </p>
              )}
            </div>

            {cta && (
              <div className="mt-auto flex w-full justify-end pt-4">
                <span className={cn(buttonVariants({ variant: "secondary", size: "lg" }))}>{cta}</span>
              </div>
            )}
          </div>
        )}
      </Root>
    </Glass>
  )
}
