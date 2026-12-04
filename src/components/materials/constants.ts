import type { IconType } from "react-icons"
import {
  LuAtom,
  LuChartLine,
  LuCog,
  LuCpu,
  LuFlaskConical,
  LuHardHat,
  LuRocket,
  LuServer,
  LuTramFront,
} from "react-icons/lu"
import type { Messages } from "@/i18n/messages"

/**
 * The archives of each degree programme, kept by the students on GitLab: the same as the old site's
 * `/materials/view/` page, in the same order. Their names are under `materiali.courses.<key>`.
 */
export const materialArchives: { key: keyof Messages["materiali"]["courses"]; href: string; icon: IconType }[] = [
  { key: "informatica", href: "https://gitlab.com/polinetwork/info", icon: LuServer },
  { key: "aerospaziale", href: "https://gitlab.com/polinetwork/AES", icon: LuRocket },
  { key: "elettronica", href: "https://gitlab.com/polinetwork/elettronica", icon: LuCpu },
  { key: "matnano", href: "https://gitlab.com/polinetwork/matnano", icon: LuAtom },
  { key: "mobility", href: "https://gitlab.com/polinetwork/mobilityMD", icon: LuTramFront },
  { key: "automazione", href: "https://gitlab.com/polinetwork/automazione", icon: LuCog },
  { key: "chimica", href: "https://gitlab.com/polinetwork/chimica", icon: LuFlaskConical },
  { key: "gestionale", href: "https://gitlab.com/polinetwork/Gestionale", icon: LuChartLine },
  { key: "edile", href: "https://gitlab.com/polinetwork/Edile", icon: LuHardHat },
]
