import {
  problemReportSchema,
  type ReportErrorKey,
  type ReportState,
  type ReportValues,
} from "@/components/problem-report/schema"
import { translate } from "@/i18n"
import type { Locale } from "@/i18n/config"
import { loadMessages } from "@/i18n/messages"
import { sendProblemReport } from "@/lib/backend.server"
import { takeProblemReport } from "@/lib/report-limit.server"

const IT_EMAIL = "it@polinetwork.org"

/** Checks a submitted report and sends it to the IT team through the backend. Messages are in `locale`. */
export async function submitProblemReport(formData: FormData, locale: Locale): Promise<ReportState> {
  // This field stays empty for people; automated fills are discarded without sending mail.
  if (formData.get("website")) return { status: "success" }
  const messages = await loadMessages(locale)
  const t = translate({ locale, messages }, "segnalaProblema")
  const values: ReportValues = {
    email: text(formData.get("email")),
    subject: text(formData.get("subject")),
    description: text(formData.get("description")),
  }
  const parsed = problemReportSchema.safeParse(values)
  if (!parsed.success) {
    // The schema's messages are keys of `segnalaProblema.errors`
    const known = (key: string): key is ReportErrorKey => key in messages.segnalaProblema.errors
    const word = (keys: string[] | undefined) => keys?.map((key) => (known(key) ? t(`errors.${key}`) : key))
    const { email, subject, description } = parsed.error.flatten().fieldErrors
    return {
      status: "error",
      errors: { email: word(email), subject: word(subject), description: word(description) },
      values,
    }
  }
  // Counted only now, so a submission sent back for its fields costs nothing
  const giveBack = takeProblemReport()
  if (!giveBack) return { status: "error", message: t("errors.tooManyReports", { address: IT_EMAIL }), values }
  // Delivery may fail or time out: then there is no status, and the form is kept so the person can retry
  const status = await sendProblemReport(parsed.data).catch(() => null)
  if (status === 204) return { status: "success" }
  // Only accepted reports count, so retrying during an outage doesn't lock anyone out
  giveBack()
  // The backend caps reports for the whole site: nobody can send one right now
  if (status === 429)
    return {
      status: "error",
      message: t("errors.tooManyReports", { address: IT_EMAIL }),
      values,
    }
  return {
    status: "error",
    message: t("errors.sendFailed", { address: IT_EMAIL }),
    values,
  }
}

function text(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value : ""
}
