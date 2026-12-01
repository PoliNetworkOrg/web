/** Content column of the redesigned pages: Figma's ~1272px column with the homepage's 24/40/64px gutters. */
export const CONTAINER = "mx-auto w-full max-w-350 px-6 sm:px-10 lg:px-16"

/** Size and wrapping of a section title, without its colour */
export const SECTION_TITLE_TYPE = "typo-headline-medium sm:typo-display-medium text-balance"

/** Section title in the grey gradient. Closing statements (`ClosingCta`) use the blue one. */
export const SECTION_TITLE = `${SECTION_TITLE_TYPE} text-gradient-grey`

export const SECTION_LEAD = "typo-body-large sm:typo-headline-extrasmall text-pretty"

/** The space between the last section and the footer */
export const PAGE_END = "pb-24 md:pb-32 xl:pb-45"

/** The gap between the sections of a page: Figma's 180px at 1728px (Su di noi, Storia), 96px on phones, 128px on tablets */
export const PAGE_SECTIONS = "flex w-full flex-col gap-24 md:gap-32 xl:gap-45"

/** Vertical rhythm of the redesigned pages: sections `PAGE_SECTIONS` apart, `PAGE_END` above the footer */
export const PAGE_MAIN = `${PAGE_SECTIONS} ${PAGE_END}`

/**
 * The space above the title, the same on every page, so the title doesn't move when changing page. It clears the
 * fixed header and leaves the title about as much air as the home page's hero (y≈184 on desktop, y≈176 on phones).
 * The other page openings (wizard, flows) use it too.
 */
export const PAGE_HERO_TOP = "pt-40 md:pt-44"

/**
 * The space under the title comes in two kinds, the same on every page of its kind:
 * - narrative pages (Su di noi, La nostra storia, Team…), mostly text: the hero is a section of its own, followed by
 *   the next one 112px later on phones, 152px on tablets and 228px from xl, to give the page room and weight;
 * - content pages (FAQ, Associazioni, Matricole, Gruppi, Progetti, Documenti), whose hero introduces a list, a search
 *   or a set of cards: these start 88/104/144px under the description, close enough to read as the page's subject.
 *
 * `PAGE_HERO` is the narrative opening, placed in a `PAGE_MAIN` (whose gap adds to its bottom padding); a page with
 * its own section rhythm puts `NARRATIVE_HERO` before its sections instead.
 * `CONTENT_HERO` is the content opening, in a `CONTENT_MAIN`: the content follows it with no gap.
 * `CONTENT_HERO_GAP` is the same space, for a hero and its content inside one flex column.
 */
export const PAGE_HERO = `${PAGE_HERO_TOP} pb-4 md:pb-6 xl:pb-12`
/** The narrative opening on its own, for pages whose sections are further apart than `PAGE_SECTIONS` */
export const NARRATIVE_HERO = `${PAGE_HERO_TOP} pb-28 md:pb-38 xl:pb-57`
export const CONTENT_HERO = `${PAGE_HERO_TOP} pb-22 md:pb-26 xl:pb-36`
export const CONTENT_HERO_GAP = "gap-22 md:gap-26 xl:gap-36"
export const CONTENT_MAIN = `flex w-full flex-col ${PAGE_END}`

/** A section made of a heading block followed by its content. */
export const SECTION_STACK = `${CONTAINER} flex flex-col gap-10 md:gap-14`

/** Placeholder for a list with nothing to show yet: dashed, so it reads as "empty" rather than as a card. */
export const EMPTY_STATE =
  "typo-body-large wrap-anywhere rounded-rectangles border border-slate-300 border-dashed px-6 py-10 text-center text-slate-600"
