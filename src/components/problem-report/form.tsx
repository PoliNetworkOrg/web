import { startTransition, useActionState, useLayoutEffect, useRef } from "react"
import { useLocale, useTranslations } from "use-intl"
import { Glass } from "@/components/glass"
import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"
import { DoneMark } from "@/components/ui/done-mark"
import { Input } from "@/components/ui/input"
import { SendIcon } from "@/components/ui/send-icon"
import type { ReportState } from "./schema"
import { submitProblemReportFn } from "./submit"

const IT_EMAIL = "it@polinetwork.org"

/**
 * `submitted`: the outcome of a submission made without JavaScript, which the server handled before rendering the page
 * (`idle` when the page was simply opened). With JavaScript the form is sent from here and the page stays where it is.
 */
export function ProblemReportForm({ submitted }: { submitted: ReportState }) {
  const t = useTranslations("segnalaProblema")
  const locale = useLocale()
  const [state, submit, pending] = useActionState(
    (_previous: ReportState, formData: FormData) => submitProblemReportFn({ data: formData }),
    submitted
  )
  if (state.status === "success") return <Sent />

  return (
    <Glass className="mx-auto w-full max-w-2xl rounded-rectangles p-6 sm:p-10">
      {/* Uncontrolled fields: after a submission without JavaScript the server renders them from state.values. They are
          read-only while sending, so what is sent is what the person sees. */}
      {/* `method` and no URL: until the script loads, or without it, the browser posts the form to this page */}
      <form
        method="post"
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          // The server answers in the page's language
          data.set("locale", locale)
          startTransition(() => submit(data))
        }}
        className="flex flex-col gap-6"
        aria-label={t("form.label")}
      >
        <div className="flex flex-col gap-2">
          <label htmlFor="report-email" className="typo-title-medium">
            {t("form.email.label")}
          </label>
          <Input
            id="report-email"
            name="email"
            defaultValue={state.values?.email}
            readOnly={pending}
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            placeholder={t("form.email.placeholder")}
            className="text-base"
            aria-describedby="report-email-help report-email-error"
            aria-invalid={!!state.errors?.email}
          />
          <p id="report-email-help" className="typo-body-medium text-text-secondary">
            {t("form.email.help")}
          </p>
          <p id="report-email-error" className="typo-body-medium text-red-700 dark:text-red-300">
            {state.errors?.email?.[0]}
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="report-subject" className="typo-title-medium">
            {t("form.subject.label")}
          </label>
          <Input
            id="report-subject"
            name="subject"
            defaultValue={state.values?.subject}
            readOnly={pending}
            required
            minLength={5}
            maxLength={120}
            placeholder={t("form.subject.placeholder")}
            className="text-base"
            aria-invalid={!!state.errors?.subject}
            aria-describedby="report-subject-error"
          />
          <p id="report-subject-error" className="typo-body-medium text-red-700 dark:text-red-300">
            {state.errors?.subject?.[0]}
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="report-description" className="typo-title-medium">
            {t("form.description.label")}
          </label>
          <textarea
            id="report-description"
            name="description"
            defaultValue={state.values?.description}
            readOnly={pending}
            required
            minLength={20}
            maxLength={5000}
            rows={7}
            placeholder={t("form.description.placeholder")}
            aria-invalid={!!state.errors?.description}
            aria-describedby="report-description-help report-description-error"
            className="w-full resize-y rounded-rectangles border border-edge/50 bg-background-blur p-4 text-base text-text-primary outline-offset-2 placeholder:text-text-secondary focus-visible:outline-2 focus-visible:outline-blue-secondary dark:border-edge"
          />
          <p id="report-description-help" className="typo-body-medium text-text-secondary">
            {t("form.description.help")}
          </p>
          <p id="report-description-error" className="typo-body-medium text-red-700 dark:text-red-300">
            {state.errors?.description?.[0]}
          </p>
        </div>
        <div className="hidden" aria-hidden="true">
          <label htmlFor="report-website">Website</label>
          <input id="report-website" name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <p className="typo-body-medium text-text-secondary">
          {t.rich("form.recipient", {
            address: IT_EMAIL,
            email: (chunks) => (
              <a href={`mailto:${IT_EMAIL}`} className="underline underline-offset-4">
                {chunks}
              </a>
            ),
            privacy: (chunks) => (
              <Link href="/privacy" className="underline underline-offset-4">
                {chunks}
              </Link>
            ),
          })}
        </p>
        {state.status === "error" && (
          <p role="alert" className="typo-body-large animate-content-enter text-red-700 dark:text-red-300">
            {state.message ?? t("form.checkFields")}
          </p>
        )}
        <Button type="submit" variant="primary" size="lg" disabled={pending} className="min-h-12 self-start px-4">
          <SendIcon sending={pending} />
          {pending ? t("form.sending") : t("form.submit")}
        </Button>
      </form>
    </Glass>
  )
}

/** It takes the place of a form that was much taller: the page is brought to it, or only the footer would be left */
function Sent() {
  const t = useTranslations("segnalaProblema")
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => ref.current?.scrollIntoView({ block: "center", behavior: "instant" }), [])
  return (
    <Glass
      ref={ref}
      className="mx-auto flex w-full max-w-2xl animate-content-enter flex-col items-start gap-5 rounded-rectangles p-6 sm:p-10"
      role="status"
    >
      <DoneMark />
      <h2 className="typo-headline-small">{t("success.title")}</h2>
      <p className="typo-body-large">{t("success.message")}</p>
      <Button asChild variant="primary" size="lg">
        <Link href="/">{t("success.home")}</Link>
      </Button>
    </Glass>
  )
}
