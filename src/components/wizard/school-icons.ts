import { FiBox } from "react-icons/fi"
import architettura from "@/assets/icons/schools/architettura.png?img"
import civile from "@/assets/icons/schools/civile.png?img"
import design from "@/assets/icons/schools/design.png?img"
import ingegneria from "@/assets/icons/schools/ingegneria.png?img"
import type { GradientIconType } from "@/components/gradient-icon"
import type { StaticImage } from "@/components/image"

/** Apart from the schools themselves (in `constants`), so the server code that only needs their slugs loads no image */
export const SCHOOL_ICONS: Record<string, GradientIconType | StaticImage> = {
  "ingegneria-industriale-informazione": ingegneria,
  auic: architettura,
  "ingegneria-civile-ambientale-territoriale": civile,
  design,
}

export const DEFAULT_SCHOOL_ICON: GradientIconType = FiBox
