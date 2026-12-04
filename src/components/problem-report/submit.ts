import { createServerFn } from "@tanstack/react-start"
import { DEFAULT_LOCALE, isLocale } from "@/i18n/config"
import { submitProblemReport } from "./submit.server"

/**
 * The form's submission from the page's script. Without JavaScript the form posts to the page itself. The form adds
 * the page's language as `locale`, so the answer is in that language.
 */
export const submitProblemReportFn = createServerFn({ method: "POST" })
  .validator((data: FormData) => {
    if (!(data instanceof FormData)) throw new Error("Expected form data")
    return data
  })
  .handler(({ data }) => {
    const locale = data.get("locale")
    return submitProblemReport(data, isLocale(locale) ? locale : DEFAULT_LOCALE)
  })
