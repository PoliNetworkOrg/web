import { useTranslations } from "use-intl"
import networkLogo from "@/assets/images/join/network-logo.png?img"
import { highlight } from "@/components/collabora/section"
import { Glass } from "@/components/glass"
import { Image } from "@/components/image"
import { CONTAINER, SECTION_LEAD, SECTION_TITLE } from "@/components/layout/page"
import { RevealGroup } from "@/components/reveal"
import { cn } from "@/lib/utils"

export function Introduction() {
  const t = useTranslations("unisciti.intro")
  return (
    <RevealGroup
      as="section"
      className={cn(CONTAINER, "grid items-center gap-x-20 gap-y-12.5 xl:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]")}
    >
      <div className="flex min-w-0 flex-col gap-7.5 max-xl:items-center max-xl:text-center">
        <h2 className={SECTION_TITLE}>{t("title")}</h2>
        <div className={cn(SECTION_LEAD, "flex max-w-200 flex-col gap-6.25")}>
          <p>{t.rich("students", { blue: highlight })}</p>
          <p>{t.rich("volunteers", { blue: highlight })}</p>
          <p>{t.rich("impact", { blue: highlight })}</p>
          <p>{t.rich("ways", { blue: highlight })}</p>
        </div>
      </div>
      {/* A round glass bubble around the logo, so it doesn't float on its own */}
      <Glass className="hidden size-72 items-center justify-center justify-self-center rounded-full border-white/50 bg-background-blur p-0 xl:flex">
        <Image src={networkLogo} alt="" sizes="224px" className="h-auto w-56" />
      </Glass>
    </RevealGroup>
  )
}
