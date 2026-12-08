import { createTranslator, type NamespaceKeys, type NestedKeyOf } from "use-intl"
import type { Locale } from "./config"
import type { Messages } from "./messages"

declare module "use-intl" {
  interface AppConfig {
    Locale: Locale
    Messages: Messages
  }
}

/** Every date is written as it reads in Milan, on the server and in the browser alike */
export const TIME_ZONE = "Europe/Rome"

/** What the root route puts in the router context for every page: the language and its messages */
export type I18nContext = { locale: Locale; messages: Messages }

/**
 * The translations of a namespace outside components: in a route's `head` (`translate(match.context, "team")`) or in a
 * loader (`translate(context, "team")`). Components use `useTranslations` instead.
 */
export function translate<Namespace extends NamespaceKeys<Messages, NestedKeyOf<Messages>>>(
  { locale, messages }: I18nContext,
  namespace: Namespace
) {
  return createTranslator({ locale, messages, namespace, timeZone: TIME_ZONE })
}
