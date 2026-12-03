import type { Locale } from "@/i18n/config"
import type { Messages } from "./types"

export type { Messages }

/** Each language in its own chunk: a page downloads only the messages of the language it is in */
const loaders: Record<Locale, () => Promise<{ default: Messages }>> = {
  it: () => import("./it"),
  en: () => import("./en"),
}

export async function loadMessages(locale: Locale): Promise<Messages> {
  return (await loaders[locale]()).default
}
