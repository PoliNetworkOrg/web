import { useEffect, useRef, useState } from "react"
import { FiMenu, FiX } from "react-icons/fi"
import { useTranslations } from "use-intl"
import { Glass } from "@/components/glass"
import { LanguageList } from "@/components/language/language-switch"
import { Link } from "@/components/link"
import { ThemeButton } from "@/components/theme-button"
import { cn } from "@/lib/utils"
import { useRoutePathname } from "@/utils/use-route-pathname"
import { isActiveHref } from "./constants"
import { Logo } from "./logo"
import { useMenuItems } from "./use-menu-items"

export const MobileLayout = ({ logoOnly = false }: { logoOnly?: boolean }) => {
  const t = useTranslations("header")
  const pathname = useRoutePathname()
  const menuItems = useMenuItems()
  const [openOn, setOpenOn] = useState<string | null>(null)
  // The links are mounted the first time the menu opens, then kept: hydrating a page doesn't pay for a closed menu
  const [rendered, setRendered] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const navRef = useRef<HTMLElement>(null)
  // Tied to the page it was opened on, so any navigation closes it (with its transition): this component persists
  // across pages
  const mobileMenuOpen = !logoOnly && openOn === pathname
  const close = () => setOpenOn(null)

  useEffect(() => {
    setOpenOn(null)
  }, [pathname])

  useEffect(() => {
    if (!mobileMenuOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setOpenOn(null)
      toggleRef.current?.focus()
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!panelRef.current?.contains(event.target as Node)) setOpenOn(null)
    }
    document.addEventListener("keydown", onKeyDown)
    document.addEventListener("pointerdown", onPointerDown)
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      document.removeEventListener("pointerdown", onPointerDown)
    }
  }, [mobileMenuOpen])

  return (
    <Glass
      frosted
      ref={panelRef}
      className={cn(
        "glass-depth fixed top-(--nav-top) right-[max(1.5rem,env(safe-area-inset-right))] left-[max(1.5rem,env(safe-area-inset-left))] z-20 box-border rounded-[36px] border-0 px-6 py-5",
        // The Figma frame is a full device screen, so its 56px offset includes the status bar, while the
        // browser viewport already starts below it. Keep a small gap that grows toward the desktop's 40px,
        // and fall back to the safe-area inset when the page is drawn under the status bar.
        "[--nav-top:max(1rem,env(safe-area-inset-top))] sm:[--nav-top:max(1.5rem,env(safe-area-inset-top))] md:[--nav-top:max(2rem,env(safe-area-inset-top))]",
        // Its own layout root: the menu growing and shrinking never lays out the page under it
        "[contain:layout_style]",
        // Open, the panel covers the page: a stronger blur keeps the titles underneath from competing with the links
        mobileMenuOpen && "backdrop-blur-xl"
      )}
      // Following any link, the current page and the logo included, closes the menu; so does tabbing out of it
      onClick={(event) => (event.target as HTMLElement).closest("a") && close()}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && close()}
    >
      <div className={cn("flex w-full items-center", logoOnly ? "justify-center" : "justify-between")}>
        <Logo />
        {!logoOnly && <ThemeButton className="-m-2 ml-auto grid size-11 place-items-center" />}
        {!logoOnly && (
          <button
            ref={toggleRef}
            type="button"
            onClick={() => {
              if (!mobileMenuOpen && navRef.current) navRef.current.scrollTop = 0
              setRendered(true)
              setOpenOn(mobileMenuOpen ? null : pathname)
            }}
            className="press-feedback group -m-2 hover:glass-glow ml-4 grid size-11 place-items-center rounded-full text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-blue-secondary"
            aria-label={mobileMenuOpen ? t("closeMenu") : t("openMenu")}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
          >
            <FiMenu
              size={24}
              aria-hidden
              className="motion-safe:group-aria-expanded:-rotate-45 col-start-1 row-start-1 transition-opacity group-aria-expanded:opacity-0 motion-safe:transition-[opacity,rotate]"
            />
            <FiX
              size={24}
              aria-hidden
              className="col-start-1 row-start-1 opacity-0 transition-opacity group-aria-expanded:opacity-100 motion-safe:rotate-45 motion-safe:transition-[opacity,rotate] motion-safe:group-aria-expanded:rotate-0"
            />
          </button>
        )}
      </div>

      {!logoOnly && (
        <div className="mobile-menu-panel" data-state={mobileMenuOpen ? "open" : "closed"} inert={!mobileMenuOpen}>
          {rendered && (
            <nav
              ref={navRef}
              id="mobile-menu"
              aria-label={t("mainMenu")}
              className="max-h-[calc(100dvh-var(--nav-top)*2-5rem)] min-h-0 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {menuItems.map((item) => (
                <div key={item.key} className="mt-5">
                  {/* As in Figma, a larger title in the blue gradient: Figma's title/large, a little smaller (20px) */}
                  <p className="typo-title-large w-fit text-[1.25rem] text-gradient-blue">{t(`menu.${item.key}`)}</p>
                  {"menu" in item && item.menu && (
                    <ul className="mt-1 flex flex-col">
                      {item.menu.map((subItem) => {
                        const active = isActiveHref(pathname, subItem.href)
                        const Icon = subItem.icon
                        return (
                          <li key={subItem.key}>
                            <Link
                              href={subItem.href}
                              aria-current={active ? "page" : undefined}
                              className={cn(
                                "typo-body-large hover:glass-glow focus-visible:glass-glow flex min-h-10 items-center justify-between gap-2 rounded-md text-text-primary decoration-1 decoration-blue-secondary underline-offset-4 outline-none transition-colors hover:underline focus-visible:ring-2 focus-visible:ring-blue-secondary focus-visible:ring-inset",
                                active && "underline"
                              )}
                            >
                              {t(`menu.${subItem.key}`)}
                              <Icon size={18} className="text-text-secondary" aria-hidden />
                            </Link>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
              ))}
              <LanguageList className="typo-body-large mt-5 border-edge/60 border-t pt-4 text-text-primary" />
            </nav>
          )}
        </div>
      )}
    </Glass>
  )
}
