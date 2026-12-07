import { type GlassPreset, type SceneConfig, SceneConfigSchema, withPreset } from "@polinetwork/glass"
import { createContext, type ReactNode, useMemo, useState } from "react"
import { useFormatter, useTranslations } from "use-intl"
import { z } from "zod"

export const GlassTuningContext = createContext<SceneConfig | null>(null)

const presets = {
  apple: { shape: { bezel: 20, shift: 13.5, curve: 3.1 } },
  figma: {
    shape: { bezel: 20, shift: 9.6, curve: 2, scaling: 0, dispersion: 0.125 },
    surface: { frost: 7.8 },
    edge: { rim: 0.8 },
  },
} satisfies Record<string, GlassPreset>

const tuningSchema = z.strictObject({
  shape: SceneConfigSchema.shape.shape.unwrap().strict(),
  surface: SceneConfigSchema.shape.surface.unwrap().strict(),
  tint: SceneConfigSchema.shape.tint.unwrap().strict(),
  edge: SceneConfigSchema.shape.edge.unwrap().strict(),
})
const tuningSections = {
  shape: tuningSchema.shape.shape.shape,
  surface: tuningSchema.shape.surface.shape,
  tint: tuningSchema.shape.tint.shape,
  edge: tuningSchema.shape.edge.shape,
}

type Section = keyof typeof tuningSections
type Field = { [S in Section]: keyof (typeof tuningSections)[S] }[Section]
type TransferFeedback = "exported" | "copied" | "imported" | "invalidJson" | "invalidSettings"
const buttonClass = "rounded-md border border-text-primary/20 px-2 py-1 hover:bg-text-primary/10"

export function GlassTuningProvider({ children, tint }: { children: ReactNode; tint: GlassPreset["tint"] }) {
  const t = useTranslations("common.glassTuner")
  const format = useFormatter()
  const [overrides, setOverrides] = useState<GlassPreset | null>(null)
  const [transfer, setTransfer] = useState<{ text: string; feedback?: TransferFeedback }>({ text: "" })
  const scene = useMemo(
    () => SceneConfigSchema.parse(withPreset("regular", { ...overrides, tint: { ...tint, ...overrides?.tint } })),
    [overrides, tint]
  )

  async function exportSettings() {
    const { shape, surface, tint: tintSettings, edge } = scene
    const text = JSON.stringify({ shape, surface, tint: tintSettings, edge }, null, 2)
    const exported = { text, feedback: "exported" } as const
    setTransfer(exported)
    try {
      await navigator.clipboard.writeText(text)
      setTransfer((current) => (current === exported ? { text, feedback: "copied" } : current))
    } catch {
      // The JSON is still available in the text field if the browser blocks clipboard access.
    }
  }

  function importSettings() {
    let data: unknown
    try {
      data = JSON.parse(transfer.text)
    } catch {
      setTransfer({ ...transfer, feedback: "invalidJson" })
      return
    }
    const settings = tuningSchema.safeParse(data)
    if (!settings.success) {
      setTransfer({ ...transfer, feedback: "invalidSettings" })
      return
    }
    setOverrides(settings.data)
    setTransfer({ ...transfer, feedback: "imported" })
  }

  function setField(section: Section, key: Field, value: number | SceneConfig["edge"]["elevation"]) {
    setOverrides((current) => ({ ...current, [section]: { ...current?.[section], [key]: value } }))
  }

  function slider<S extends Section, K extends keyof SceneConfig[S] & keyof (typeof tuningSections)[S] & Field>(
    section: S,
    key: K,
    label: string
  ) {
    const schema = tuningSections[section][key]
    const value = scene[section][key]
    const range = schema instanceof z.ZodDefault ? schema.unwrap() : schema
    if (typeof value !== "number" || !(range instanceof z.ZodNumber)) return null

    return (
      <label className="grid grid-cols-[7rem_1fr_2.75rem] items-center gap-2">
        <span>{label}</span>
        <input
          className="w-full min-w-0 accent-sky-500"
          type="range"
          min={range.minValue ?? undefined}
          max={range.maxValue ?? undefined}
          step={key === "dispersion" ? 0.005 : 0.01}
          value={value}
          onChange={(event) => {
            const next = range.safeParse(event.currentTarget.valueAsNumber)
            if (next.success) setField(section, key, next.data)
          }}
        />
        <span aria-hidden className="text-right tabular-nums">
          {format.number(value, { maximumFractionDigits: 3 })}
        </span>
      </label>
    )
  }

  return (
    <GlassTuningContext value={overrides ? scene : null}>
      {children}
      <details
        glass-ignore=""
        className="fixed right-4 bottom-4 z-[100] rounded-xl border border-text-primary/20 bg-background text-sm text-text-primary shadow-xl"
      >
        <summary className="cursor-pointer rounded-xl px-3 py-2 font-semibold">{t("title")}</summary>
        <div className="grid max-h-[min(70dvh,38rem)] w-80 max-w-[calc(100vw-2rem)] gap-3 overflow-y-auto overscroll-contain px-3 pb-3">
          <div className="flex flex-wrap gap-1.5">
            <button type="button" className={buttonClass} onClick={() => setOverrides(null)}>
              {t("reset")}
            </button>
            <button type="button" className={buttonClass} onClick={() => setOverrides(presets.apple)}>
              {t("apple")}
            </button>
            <button type="button" className={buttonClass} onClick={() => setOverrides(presets.figma)}>
              {t("figma")}
            </button>
          </div>
          <div className="grid gap-1.5">
            <label className="grid gap-1">
              <span className="font-semibold">{t("json.label")}</span>
              <textarea
                className="w-full rounded-md border border-text-primary/20 bg-background p-2 font-mono text-xs"
                rows={3}
                spellCheck={false}
                aria-invalid={transfer.feedback === "invalidJson" || transfer.feedback === "invalidSettings"}
                placeholder={t("json.placeholder")}
                value={transfer.text}
                onChange={(event) => setTransfer({ text: event.currentTarget.value })}
              />
            </label>
            <div className="flex flex-wrap gap-1.5">
              <button type="button" className={buttonClass} onClick={exportSettings}>
                {t("json.export")}
              </button>
              <button type="button" className={buttonClass} onClick={importSettings}>
                {t("json.import")}
              </button>
            </div>
            <output className="text-xs" aria-live="polite">
              {transfer.feedback && t(`json.${transfer.feedback}`)}
            </output>
          </div>
          <fieldset className="grid gap-1">
            <legend className="mb-1 font-semibold">{t("lens")}</legend>
            {slider("shape", "shift", t("fields.shift"))}
            {slider("shape", "bezel", t("fields.bezel"))}
            {slider("shape", "curve", t("fields.curve"))}
            {slider("shape", "dispersion", t("fields.dispersion"))}
            {slider("shape", "scaling", t("fields.scaling"))}
            <p className="text-xs opacity-70">{t("webglOnly")}</p>
          </fieldset>
          <fieldset className="grid gap-1">
            <legend className="mb-1 font-semibold">{t("surface")}</legend>
            {slider("surface", "frost", t("fields.frost"))}
            {slider("tint", "opacity", t("fields.opacity"))}
            {slider("tint", "saturate", t("fields.saturate"))}
            {slider("tint", "lift", t("fields.lift"))}
          </fieldset>
          <fieldset className="grid gap-1">
            <legend className="mb-1 font-semibold">{t("edges")}</legend>
            {slider("edge", "rim", t("fields.rim"))}
            {slider("edge", "stroke", t("fields.stroke"))}
            {slider("edge", "shadow", t("fields.shadow"))}
            {slider("edge", "presence", t("fields.presence"))}
            <label className="flex items-center justify-between gap-2">
              <span>{t("fields.elevation")}</span>
              <select
                className="rounded-md border border-text-primary/20 bg-background px-2 py-1"
                value={scene.edge.elevation}
                onChange={(event) => {
                  const elevation = tuningSections.edge.elevation.safeParse(event.currentTarget.value)
                  if (elevation.success) setField("edge", "elevation", elevation.data)
                }}
              >
                {tuningSections.edge.elevation.unwrap().options.map((value) => (
                  <option key={value} value={value}>
                    {t(`elevation.${value}`)}
                  </option>
                ))}
              </select>
            </label>
          </fieldset>
        </div>
      </details>
    </GlassTuningContext>
  )
}
