import { FiChevronDown, FiGlobe } from "react-icons/fi"
import { useLocale, useTranslations } from "use-intl"
import { Glass } from "@/components/glass"
import { LanguageLink } from "@/components/language/language-switch"
import { Link } from "@/components/link"
import { ThemeButton } from "@/components/theme-button"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"
import { LOCALE_NAMES, LOCALES } from "@/i18n/config"
import { cn } from "@/lib/utils"
import { useRoutePathname } from "@/utils/use-route-pathname"
import { isActiveHref } from "./constants"
import { Logo } from "./logo"
import { useMenuItems } from "./use-menu-items"

export const DesktopLayout = ({ logoOnly = false }: { logoOnly?: boolean }) => {
  const t = useTranslations("header.menu")
  const tLanguage = useTranslations("language")
  const locale = useLocale()
  const pathname = useRoutePathname()
  const menuItems = useMenuItems()
  const removeDefaultHoverEffectClass = "hover:bg-transparent focus:bg-transparent bg-transparent!"
  const customHoverEffectClass =
    "hover:underline decoration-1 decoration-blue-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-blue-secondary"
  // The current page, and the section that contains it, keep the hover underline
  const activeClass = "underline decoration-1 decoration-blue-secondary underline-offset-4"
  const menuContentClass =
    "-translate-x-1/2 overflow-visible! group/menu left-1/2 mt-8.5! rounded-none! border-none bg-transparent p-0 shadow-none! data-[state=closed]:animate-menu-out! data-[state=open]:animate-menu-in! data-[state=closed]:bg-transparent data-[state=open]:bg-transparent"
  // Stronger blur than the header pill: the panel opens over the page titles. Same rounding as the site's other glass
  // panels (tabs, accordions), not Glass's default
  const menuPanelClass =
    "glass-depth w-fit text-nowrap rounded-3xl border-0 p-3 backdrop-blur-xl group-data-[state=closed]/menu:animate-fade-out group-data-[state=open]/menu:animate-fade-in"
  const menuLinkClass = cn(
    "flex shrink-0 flex-row flex-nowrap items-center justify-between gap-6 px-3 py-2",
    removeDefaultHoverEffectClass,
    customHoverEffectClass
  )

  return (
    <div className="fixed top-10 right-[max(1.5rem,env(safe-area-inset-right))] left-[max(1.5rem,env(safe-area-inset-left))] z-20 mx-auto box-border max-w-261.25 rounded-full">
      <Glass className="glass-depth pointer-events-none absolute inset-0 rounded-full border-0" />

      <NavigationMenu
        viewport={false}
        className="relative top-0 flex max-w-full shrink-0 items-stretch bg-transparent px-17.5 py-5 [&>div]:w-full"
      >
        <NavigationMenuList className={cn("flex w-full", logoOnly ? "justify-center" : "justify-between")}>
          {logoOnly ? (
            <Logo />
          ) : (
            <NavigationMenuLink asChild className={cn("p-0 py-0.75", removeDefaultHoverEffectClass)}>
              <Logo />
            </NavigationMenuLink>
          )}

          {!logoOnly &&
            menuItems.map((item) => (
              <NavigationMenuItem key={item.key}>
                {"menu" in item ? (
                  <>
                    <NavigationMenuTrigger
                      className={cn(
                        "typo-body-medium group h-fit p-0 font-red-hat text-text-primary [&_.lucide-chevron-down]:hidden",
                        removeDefaultHoverEffectClass,
                        customHoverEffectClass,
                        item.menu.some((subItem) => isActiveHref(pathname, subItem.href)) && activeClass
                      )}
                      hideChevron
                      onPointerEnter={(e) => e.preventDefault()}
                      onPointerLeave={(e) => e.preventDefault()}
                      onPointerMove={(e) => e.preventDefault()}
                    >
                      <div className="flex flex-col gap-1">
                        <span className="typo-body-medium font-red-hat text-text-primary">{t(item.key)}</span>
                      </div>
                      <FiChevronDown
                        size={16}
                        className="relative top-px ml-1 text-text-primary ease-(--ease-ui-out) group-data-[state=open]:rotate-180 motion-safe:transition-transform"
                      />
                    </NavigationMenuTrigger>

                    <NavigationMenuContent className={menuContentClass}>
                      <Glass className={menuPanelClass}>
                        <ul className="flex flex-col gap-1">
                          {item.menu.map((subItem) => {
                            const Icon = subItem.icon
                            const active = isActiveHref(pathname, subItem.href)
                            return (
                              <li key={subItem.key}>
                                <NavigationMenuLink
                                  asChild
                                  active={active}
                                  className={cn(menuLinkClass, active && activeClass)}
                                >
                                  <Link href={subItem.href}>
                                    <span className="typo-body-medium font-red-hat text-text-primary">
                                      {t(subItem.key)}
                                    </span>
                                    <Icon size={20} className="text-text-primary" aria-hidden />
                                  </Link>
                                </NavigationMenuLink>
                              </li>
                            )
                          })}
                        </ul>
                      </Glass>
                    </NavigationMenuContent>
                  </>
                ) : (
                  <NavigationMenuLink asChild active={isActiveHref(pathname, item.href)}>
                    <Link
                      href={item.href}
                      className={cn(
                        "typo-body-medium font-red-hat text-text-primary",
                        removeDefaultHoverEffectClass,
                        customHoverEffectClass,
                        isActiveHref(pathname, item.href) && activeClass
                      )}
                    >
                      {t(item.key)}
                    </Link>
                  </NavigationMenuLink>
                )}
              </NavigationMenuItem>
            ))}

          {!logoOnly && (
            // One item for both icons, so they sit together instead of being spread like the text links
            <NavigationMenuItem className="flex items-center gap-2">
              {/* Only the globe in the bar; the languages open in a glass panel like the other menus */}
              <NavigationMenuTrigger
                className={cn(
                  "h-fit rounded-full p-0.75 text-text-primary",
                  removeDefaultHoverEffectClass,
                  "hover:text-blue-secondary focus-visible:outline-2 focus-visible:outline-blue-secondary focus-visible:outline-solid data-[state=open]:text-blue-secondary motion-safe:transition-colors"
                )}
                hideChevron
                aria-label={tLanguage("label")}
                onPointerEnter={(e) => e.preventDefault()}
                onPointerLeave={(e) => e.preventDefault()}
                onPointerMove={(e) => e.preventDefault()}
              >
                <FiGlobe size={20} aria-hidden />
              </NavigationMenuTrigger>

              <NavigationMenuContent className={menuContentClass}>
                <Glass className={menuPanelClass}>
                  <ul className="flex flex-col gap-1">
                    {LOCALES.map((option) => {
                      const current = option === locale
                      return (
                        <li key={option}>
                          <NavigationMenuLink
                            asChild
                            active={current}
                            aria-current={current ? "true" : undefined}
                            // The page is already in this language: just close the menu
                            onClick={(event) => current && event.preventDefault()}
                            className={cn(menuLinkClass, current && activeClass)}
                          >
                            <LanguageLink locale={option}>
                              <span className="typo-body-medium font-red-hat text-text-primary">
                                {LOCALE_NAMES[option]}
                              </span>
                            </LanguageLink>
                          </NavigationMenuLink>
                        </li>
                      )
                    })}
                  </ul>
                </Glass>
              </NavigationMenuContent>
              <ThemeButton size={20} className="p-0.75" />
            </NavigationMenuItem>
          )}
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  )
}
