# Guides collection

## How to apply styles based on Figma design
This guide is especially useful when customizing shadcn components to fit our design on Figma.  

> [!important]
> When reusing styled blocks of elements many times, consider creating a custom component.
> 
> AVOID applying colors or typography by manually adding tailwind rules, 
> use instead our custom variables as shown below

### Background color
Use `bg-` and append the color variable  
NB: do NOT include the variable class (e.g. `neutrals`) in the classname  

e.g. `neutrals/background` => `bg-text-primary`  
e.g. `buttons/primary/default` => `bg-button-primary`  
e.g. `buttons/primary/hover` => `bg-button-primary-hover`  

### Text color
Use `text-` and append the color variable  
NB: do NOT include the variable class (e.g. `neutrals`) in the classname    

e.g. `neutrals/text-primary` => `text-text-primary`  
e.g. `accents/blue-secondary` => `text-blue-secondary`  

### Typography
We created a custom [Tailwind utility class](https://tailwindcss.com/docs/adding-custom-styles#adding-custom-utilities)
to apply the styles matching the typography library on Figma.  
Use `typo-`, adding the type and the weight separated by hyphen.  

e.g. `polinet-type/baseline/display/extralarge` => `typo-display-extralarge`  
e.g. `polinet-type/baseline/label/small` => `typo-label-small` 


## How to create a new UI component
We use shadcn components as base UI elements because they support variants and sizes, while usually following React reusable components guidelines.  

> [!important]
> shadcn components must be UI elements that are generally used across the website (like a Card or a Button).  
> If you need a component page-specific or section-specific, build upon shadcn components.  
> shadcn components must be the individual pieces that compose an end-user component.  

Check if we already have that UI component in the `src/components/ui` folder.  
- If it does not exist:
  1. visit [shadcn's components list](https://ui.shadcn.com/docs/components) and follow the instructions to install
  2. change the default styling using our custom theme variables based on Figma design. See [this guide](#how-to-apply-styles-based-on-figma-design)
> [!important]
> We are using shadcn with `"cssVariables": false` to avoid their defautl `bg-background`, `text-accent-foreground` and others.
> So, we highly recommend to wipe the most of the pre-generated classname string and building it on your own, using our custom CSS/Tailwind variables

- If the component already exists, but you need to add variants or sizes, follow the shadcn's button implementation:
  1. visit [shadcn's button page](https://ui.shadcn.com/docs/components/button#installation)   
  2. click on "Manual"
  3. expand the code section and see how it is done

## How to write text for the site (Italian and English)
The site is in Italian (`/team`) and English (`/en/team`). No text a visitor reads is written in a component: it lives
in the messages, one JSON file per namespace and language, under `src/i18n/messages/it/` and `src/i18n/messages/en/`.
Italian is the source: the English files must have exactly the same keys (`pnpm test` fails otherwise).

- A namespace is a page (`storia`, `team`…) or a part every page shares (`common`, `header`, `footer`). Keys are
  camelCase and grouped by section of the page: `storia.hero.title`, `storia.timeline.events.2016.description`.
- In a component: `const t = useTranslations("storia")`, then `t("hero.title")`. The language is `useLocale()`.
- Text with links, bold or line breaks: write tags in the message and give each one with `t.rich`:
  `"intro": "Leggi la <guide>guida</guide>"` → `t.rich("intro", { guide: (chunks) => <Link href="/guide">{chunks}</Link> })`.
- Values that change: `"members": "{count, plural, one {# membro} other {# membri}}"` → `t("members", { count })`.
- Lists of items (cards, timelines, people): keep their data (links, icons, images, ids) in the component's
  `constants.ts`, each item with a stable `key`, and their text in the messages under that key.
- A page's `<title>` and description: `head: ({ match }) => { const t = translate(match.context, "storia") … }`, with
  `translate` from `@/i18n`.
- What the backend stores in both languages (`descriptionIt`, `descriptionEn`): `localized(record, "description",
  locale)` from `@/i18n/localized`; where the Italian field has no suffix (the freshman cards' `title` and `titleEn`,
  the acknowledgements' group `title` and `titleEn`, a person's `detail` and `detailEn`), `inLocale(italian, english,
  locale)`. What it stores only in Italian (group names, documents) is shown as it is.
- Dates and numbers: `useFormatter()` in components, never `Intl.*("it-IT")` with a hard-coded language.
- Links inside the site use `Link` with the Italian path (`/team`): on English pages it adds the `/en` by itself.
- Names (PoliNetwork, Politecnico di Milano, PoliMi, names of people and associations) stay as they are.

## How to add motion to the site
Something moves to say what happened: what opened, where it came from, that a press was felt. If it says nothing, it
stays still. What is used many times in a row (typing in a search, a filter, the keyboard) is instant or nearly so.

- Durations and curves are the tokens at the top of `src/styles/animations.css`, one per role: `duration-(--motion-move)
  ease-(--ease-ui-move)`. A plain `transition-colors` already is `--motion-fast`. No numbers written in a component; for
  the few animations a script runs, the same values are in `src/utils/motion.ts`.
- Move `transform` and `opacity`. An opacity, a filter or a mask on something that *contains* glass cuts the glass off
  from the page behind it: put them on the glass itself or on what is inside.
- The server's HTML is complete and visible: an entrance can move what is there, not hide it until a script arrives.
- `prefers-reduced-motion` gets the same result without the travel. In CSS write the movement inside
  `@media (prefers-reduced-motion: no-preference)`; in a script use `useReducedMotion` from `src/utils/motion.ts`.
- What follows the scroll moves with it, forwards and back, and is readable at every point: `animation-timeline: view()`
  inside `@supports` (`styles/devices.css`), so that no script runs and a browser without it shows the final state.
- The steps of a timeline are a `FillLine` between `TimelineTile`s: the tiles light up by themselves.
- An arrow on a link or a button gets `nudge-right`, `nudge-out`...: it leans the way it leads on hover. What is done is
  a `DoneMark` or a `FiCheck` with `animate-tick`, what is being sent a `SendIcon`, and a dialog with several steps a
  `DialogSteps`.
- A row of cards to read that doesn't fit is a `CardDeck` (`src/components/card-deck.tsx`). Where a grid helps comparing,
  keep the grid and show the deck only on phones.
