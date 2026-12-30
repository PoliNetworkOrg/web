import { useEffect, useRef, useState } from "react"
import { useTranslations } from "use-intl"
import { DialogSteps } from "@/components/ui/dialog-steps"
import { getLevel, getSchool } from "@/components/wizard/constants"
import { fetchCourseSlugs } from "@/queries/functions"
import type { MissingGroupLinkReportInput } from "@/queries/types"
import { courseLabel, humanizeSlug, levelLabel, schoolLabel } from "@/utils/labels"
import { CategoryStep } from "./category-step"
import { CourseStep } from "./course-step"
import { DetailsStep } from "./details-step"
import { LevelStep } from "./level-step"
import { SchoolStep } from "./school-step"
import type {
  MissingLinkTarget,
  ReportMissingLinkCategory,
  ReportMissingLinkSelection,
  ReportMissingLinkStep,
} from "./types"

const ORDER: ReportMissingLinkStep[] = ["category", "school", "level", "course", "details"]

export function ReportMissingLinkFlow({
  onBack,
  onSubmit,
  status,
  target,
}: {
  onBack: () => void
  onSubmit: (report: MissingGroupLinkReportInput) => void
  status: "idle" | "submitting" | "error" | "rateLimited"
  target?: MissingLinkTarget
}) {
  const t = useTranslations("gruppi")
  const [step, setStep] = useState<ReportMissingLinkStep>(target ? "details" : "category")
  const [category, setCategory] = useState<ReportMissingLinkCategory | null>(target?.category ?? null)
  const [selection, setSelection] = useState<ReportMissingLinkSelection>({ school: null, level: null, course: null })
  const [courses, setCourses] = useState<string[] | "loading" | "error">("loading")
  const [details, setDetails] = useState("")
  const [detailsFrom, setDetailsFrom] = useState<ReportMissingLinkStep | null>(null)
  const courseRequest = useRef(0)

  useEffect(() => {
    if (!selection.school || !selection.level) return

    const request = ++courseRequest.current
    setCourses("loading")
    void fetchCourseSlugs({ data: { school: selection.school, level: selection.level } })
      .then((result) => {
        if (request === courseRequest.current) setCourses(result)
      })
      .catch(() => {
        if (request === courseRequest.current) setCourses("error")
      })
  }, [selection.level, selection.school])

  // What the report is about, in the page's language: the page's target, read from its label
  // (`didattica.<school>.<level>.<course>`), or what the visitor picked
  const [, targetSchool, targetLevel, targetCourse] = target?.category === "didattica" ? target.label.split(".") : []
  const where = target ? { school: targetSchool, level: targetLevel, course: targetCourse } : selection
  const school = where.school ? getSchool(where.school) : undefined
  const level = where.school && where.level ? getLevel(where.school, where.level) : undefined
  const schoolName = school && t(`schools.${school.key}`)
  const path =
    (target?.category ?? category) === "extra"
      ? t("extra.title")
      : [schoolName, level && t(`levels.${level.key}.name`), where.course ? humanizeSlug(where.course) : undefined]
          .filter(Boolean)
          .join(" · ")

  function selectCategory(next: ReportMissingLinkCategory) {
    setCategory(next)
    setSelection({ school: null, level: null, course: null })
    if (next === "extra") {
      setDetailsFrom("category")
      setStep("details")
    } else {
      setStep("school")
    }
  }

  function selectSchool(schoolSlug: string) {
    setSelection({ school: schoolSlug, level: null, course: null })
    setStep("level")
  }

  function selectLevel(levelSlug: string) {
    setSelection((current) => ({ ...current, level: levelSlug, course: null }))
    setStep("course")
  }

  function selectCourse(course: string) {
    setSelection((current) => ({ ...current, course }))
    setDetailsFrom("course")
    setStep("details")
  }

  function specifyMissing(from: ReportMissingLinkStep) {
    setDetailsFrom(from)
    setStep("details")
  }

  function goBack() {
    if (step === "category") {
      onBack()
      return
    }

    if (step === "school") {
      setSelection({ school: null, level: null, course: null })
      setStep("category")
      return
    }

    if (step === "level") {
      setSelection({ school: null, level: null, course: null })
      setStep("school")
      return
    }

    if (step === "course") {
      setSelection((current) => ({ ...current, level: null, course: null }))
      setStep("level")
      return
    }

    // step === "details"
    if (target) {
      onBack()
    } else {
      setStep(detailsFrom ?? "category")
    }
  }

  function submit() {
    if (!details.trim() || status === "submitting") return

    const label =
      target?.label ??
      (category === "extra"
        ? "Gruppi Extra"
        : selection.school && selection.course && selection.level
          ? courseLabel(selection.school, selection.level, selection.course)
          : selection.school && selection.level
            ? levelLabel(selection.school, selection.level)
            : selection.school
              ? schoolLabel(selection.school)
              : null)

    if (label === null) return

    onSubmit({
      reportType: "missing",
      label,
      details: details.trim(),
    })
  }

  function renderStep() {
    if (step === "category") {
      return <CategoryStep onBack={goBack} onSelect={selectCategory} />
    }

    if (step === "school") {
      return <SchoolStep onBack={goBack} onSelect={selectSchool} />
    }

    if (step === "level" && selection.school) {
      return (
        <LevelStep
          schoolName={schoolName}
          schoolSlug={selection.school}
          onBack={goBack}
          onSelectLevel={selectLevel}
          onSpecifyMissing={() => specifyMissing("level")}
        />
      )
    }

    if (step === "course" && selection.school && selection.level) {
      return (
        <CourseStep
          path={path}
          courses={courses}
          onBack={goBack}
          onSelectCourse={selectCourse}
          onSpecifyMissing={() => specifyMissing("course")}
        />
      )
    }

    return (
      <DetailsStep
        path={path}
        category={category}
        details={details}
        status={status}
        onBack={goBack}
        onChangeDetails={setDetails}
        onSubmit={submit}
      />
    )
  }

  return <DialogSteps step={ORDER.indexOf(step)}>{renderStep()}</DialogSteps>
}
