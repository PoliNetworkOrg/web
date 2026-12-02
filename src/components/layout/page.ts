/** Content column of the redesigned pages: Figma's ~1272px column with the homepage's 24/40/64px gutters. */
export const CONTAINER = "mx-auto w-full max-w-350 px-6 sm:px-10 lg:px-16"

/** Size and wrapping of a section title, without its colour */
export const SECTION_TITLE_TYPE = "typo-headline-medium sm:typo-display-medium text-balance"

/** Section title in the grey gradient. Closing statements (`ClosingCta`) use the blue one. */
export const SECTION_TITLE = `${SECTION_TITLE_TYPE} text-gradient-grey`

export const SECTION_LEAD = "typo-body-large sm:typo-headline-extrasmall text-pretty"

/**
 * The vertical rhythm comes in two kinds, the same on every page of its kind:
 * - narrative pages (the home, Su di noi, La nostra storia, Team, Unisciti…), mostly text, get room and weight: 128px
 *   under the hero on phones (152 on tablets, 228 from xl), then 112/128/180px between sections and before the footer;
 * - content pages (FAQ, Associazioni, Matricole, Gruppi, Progetti, Documenti), whose hero introduces a list, a search
 *   or cards, keep them closer: 88/104/144px under the hero, then 80/96/128px between sections and before the footer.
 */
export const PAGE_SECTIONS = "flex w-full flex-col gap-28 md:gap-32 xl:gap-45"
export const PAGE_END = "pb-28 md:pb-32 xl:pb-45"
/** A narrative page: sections `PAGE_SECTIONS` apart, `PAGE_END` above the footer */
export const PAGE_MAIN = `${PAGE_SECTIONS} ${PAGE_END}`

export const CONTENT_SECTIONS = "flex w-full flex-col gap-20 md:gap-24 xl:gap-32"
export const CONTENT_END = "pb-20 md:pb-24 xl:pb-32"
/** A content page: its hero (`CONTENT_HERO`), then its content; several sections go in a `CONTENT_SECTIONS` */
export const CONTENT_MAIN = `flex w-full flex-col ${CONTENT_END}`

/**
 * The space above the title, the same on every page, so the title doesn't move when changing page. It clears the
 * fixed header and leaves the title about as much air as the home page's hero (y≈184 on desktop, y≈176 on phones).
 * The other page openings (wizard, flows) use it too.
 */
export const PAGE_HERO_TOP = "pt-40 md:pt-44"

/**
 * The space under the title, by kind of page (see above):
 * - `PAGE_HERO`, the narrative opening, is placed in a `PAGE_MAIN`, whose gap adds to its bottom padding;
 * - `CONTENT_HERO`, the content opening, is followed by the content with no gap; `CONTENT_HERO_GAP` is the same space,
 *   for a hero and its content inside one flex column.
 */
export const PAGE_HERO = `${PAGE_HERO_TOP} pb-4 md:pb-6 xl:pb-12`
export const CONTENT_HERO = `${PAGE_HERO_TOP} pb-22 md:pb-26 xl:pb-36`
export const CONTENT_HERO_GAP = "gap-22 md:gap-26 xl:gap-36"

/** A section made of a heading block followed by its content. */
export const SECTION_STACK = `${CONTAINER} flex flex-col gap-10 md:gap-14`

/** Placeholder for a list with nothing to show yet: dashed, so it reads as "empty" rather than as a card. */
export const EMPTY_STATE =
  "typo-body-large wrap-anywhere rounded-rectangles border border-slate-300 border-dashed px-6 py-10 text-center text-slate-600"
