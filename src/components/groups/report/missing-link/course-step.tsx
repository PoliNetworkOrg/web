import { useTranslations } from "use-intl"
import { CardCourse } from "@/components/card-course"
import { Spinner } from "@/components/spinner"
import { Button } from "@/components/ui/button"
import { DialogDescription, DialogFooter, DialogHeader } from "@/components/ui/dialog"
import { humanizeSlug } from "@/utils/labels"

export function CourseStep({
  path,
  courses,
  onBack,
  onSelectCourse,
  onSpecifyMissing,
}: {
  path: string
  courses: string[] | "loading" | "error"
  onBack: () => void
  onSelectCourse: (course: string) => void
  onSpecifyMissing: () => void
}) {
  const t = useTranslations("gruppi.report.missing")
  return (
    <>
      <DialogHeader title={t("title")} onBack={onBack}>
        <DialogDescription>{path}</DialogDescription>
      </DialogHeader>
      <div className="flex max-h-68 flex-col gap-3 overflow-y-auto pr-1">
        {courses === "loading" ? (
          <div className="flex justify-center py-8">
            <Spinner className="fill-blue-primary text-blue-primary/20" />
          </div>
        ) : courses === "error" ? (
          <p role="alert" className="typo-body-medium text-text-secondary">
            {t("coursesUnavailable")}
          </p>
        ) : courses.length > 0 ? (
          courses.map((course) => (
            <button
              key={course}
              type="button"
              data-course-option
              className="press-feedback rounded-rectangles text-left focus-visible:ring-2 focus-visible:ring-blue-primary"
              onClick={() => onSelectCourse(course)}
            >
              <CardCourse courseName={humanizeSlug(course)} />
            </button>
          ))
        ) : (
          <p className="typo-body-medium text-text-secondary">{t("noCourses")}</p>
        )}
      </div>
      <DialogFooter>
        <Button variant="primary" onClick={onSpecifyMissing}>
          {t("specify")}
        </Button>
      </DialogFooter>
    </>
  )
}
