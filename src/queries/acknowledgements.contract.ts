import { z } from "zod"

/**
 * A copy of the shapes of the backend's `web.acknowledgements.list` (PoliNetworkOrg/backend,
 * `src/routers/web/acknowledgements.ts`): the projects of the thanks page, their sections and the people credited in
 * them. The published `@polinetwork/backend` package predates them, so `acknowledgements.server.ts` parses the
 * response with these schemas. Keep the two copies in step.
 */

/** The icons a section can show; `directory-view.tsx` draws each one. An icon the site doesn't know yet is dropped. */
export const ACKNOWLEDGEMENT_ICONS = [
  "settings",
  "palette",
  "code",
  "smile",
  "users",
  "megaphone",
  "server",
  "shield",
  "book",
  "camera",
  "heart",
  "star",
] as const
export type AcknowledgementIcon = (typeof ACKNOWLEDGEMENT_ICONS)[number]

/** A credited person: the name and the optional tag shown under it, in Italian and English (empty until translated) */
const creditSchema = z.object({
  id: z.number(),
  name: z.string(),
  tag: z.string().nullable(),
  tagEn: z.string().nullable(),
  /** The backend always emits a non-empty opaque key for a People link and null for a name typed by hand. */
  contributorKey: z.string().min(1).nullable(),
})

const sectionSchema = z.object({
  id: z.number(),
  name: z.string(),
  nameEn: z.string(),
  icon: z
    .string()
    .transform((icon) =>
      (ACKNOWLEDGEMENT_ICONS as readonly string[]).includes(icon) ? (icon as AcknowledgementIcon) : null
    ),
  credits: z.array(creditSchema),
})

/** `credits` are the people listed directly under the project, outside its sections; `url` makes its name a link */
const projectSchema = z.object({
  id: z.number(),
  name: z.string(),
  nameEn: z.string(),
  url: z.string().nullable(),
  sections: z.array(sectionSchema),
  credits: z.array(creditSchema),
})

export const acknowledgementsSchema = z.object({ projects: z.array(projectSchema) })
export type Acknowledgements = z.infer<typeof acknowledgementsSchema>
export type AcknowledgementProject = Acknowledgements["projects"][number]
export type AcknowledgementCredit = AcknowledgementProject["credits"][number]
