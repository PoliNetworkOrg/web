import { FiAward, FiBook, FiLayers } from "react-icons/fi"
import type { Level, School } from "@/components/wizard/types"

export const SCHOOLS: School[] = [
  {
    slug: "ingegneria-industriale-informazione",
    key: "industriale",
    name: "Scuola di Ingegneria Industriale e dell'Informazione",
  },
  { slug: "auic", key: "auic", name: "Scuola di Architettura, Urbanistica, Ingegneria delle Costruzioni" },
  {
    slug: "ingegneria-civile-ambientale-territoriale",
    key: "civile",
    name: "Scuola di Ingegneria Civile, Ambientale e Territoriale",
  },
  { slug: "design", key: "design", name: "Scuola di Design" },
]

export const LEVELS: Level[] = [
  // The first degree, the advanced one, and the two in a single programme
  { slug: "triennale", key: "triennale", name: "Triennale", icon: FiBook },
  { slug: "magistrale", key: "magistrale", name: "Magistrale", icon: FiAward },
]

const CICLO_UNICO_LEVEL: Level = { slug: "ciclo-unico", key: "cicloUnico", name: "Ciclo Unico", icon: FiLayers }

const SCHOOLS_WITH_CICLO_UNICO = new Set(["auic"])

export function getSchool(slug: string) {
  return SCHOOLS.find((school) => school.slug === slug)
}

export function getLevelsForSchool(schoolSlug: string): Level[] {
  return SCHOOLS_WITH_CICLO_UNICO.has(schoolSlug) ? [...LEVELS, CICLO_UNICO_LEVEL] : LEVELS
}

export function getLevel(schoolSlug: string, slug: string) {
  return getLevelsForSchool(schoolSlug).find((level) => level.slug === slug)
}
