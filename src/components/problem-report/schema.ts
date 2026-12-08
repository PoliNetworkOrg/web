import { z } from "zod"
import type { Messages } from "@/i18n/messages"

/** The key of a validation error in the `segnalaProblema.errors` messages: the server words it in the page's language */
export type ReportErrorKey = keyof Messages["segnalaProblema"]["errors"]
const error = (key: ReportErrorKey) => key

export const problemReportSchema = z.object({
  email: z
    .string()
    .trim()
    .pipe(z.email(error("emailInvalid")).max(254, error("emailInvalid"))),
  subject: z
    .string()
    .trim()
    .min(5, error("subjectTooShort"))
    .max(120, error("subjectTooLong"))
    .refine((value) => !/[\r\n]/.test(value), error("subjectOneLine")),
  description: z.string().trim().min(20, error("descriptionTooShort")).max(5000, error("descriptionTooLong")),
})
export type ReportValues = Record<"email" | "subject" | "description", string>
export type ReportState = {
  status: "idle" | "error" | "success"
  message?: string
  errors?: Partial<Record<keyof ReportValues, string[]>>
  /** What the person submitted, sent back on errors so the fields survive a submission without JavaScript. */
  values?: ReportValues
}
