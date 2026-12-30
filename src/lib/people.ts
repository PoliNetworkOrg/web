/**
 * Registro degli incarichi di PoliNetwork, dal 2016 a oggi: l'unica fonte per l'archivio della Storia e per chi è in
 * carica in Struttura. Ogni elenco è in ordine cronologico e il mandato in carica (`current`) è sempre l'ultimo.
 *
 * Trascritto dal sito precedente: https://polinetwork.org/it/learnmore/about_us/ (in carica) e
 * https://polinetwork.org/it/learnmore/about_us/history/ (storico). Le date mancanti restano vuote, non stimate.
 * Quando cambia un incarico: chiudi il mandato in carica con `to`, togli `current` e aggiungi il nuovo in fondo.
 * I team lead vanno ad anni accademici: a ogni nuovo anno (o cambio a metà anno) aggiungi un mandato con
 * `academicYear`, spostando `current` sull'ultimo.
 */

import { useTranslations } from "use-intl"
import type { Messages } from "@/i18n/messages"

/** Anno e mese, "AAAA-MM" */
type Month = `${number}-${"01" | "02" | "03" | "04" | "05" | "06" | "07" | "08" | "09" | "10" | "11" | "12"}`
/** Anno e mese, o solo l'anno ("AAAA") quando il mese non è noto */
type When = Month | `${number}`

// Every text of the register lives in the `people` messages: the data holds the keys, `usePeopleText` reads them
type PeopleMessages = Messages["people"]
export type RoleKey = keyof PeopleMessages["roles"]
export type TermKey = keyof PeopleMessages["terms"]
export type AreaKey = keyof PeopleMessages["areas"]
export type FormerNameKey = keyof PeopleMessages["formerNames"]
export type NoteKey = keyof PeopleMessages["notes"]

/** A person and the key of their role in `people.roles`. No name: someone not announced yet (`people.secret`) */
export type Holder = { name?: string; role?: RoleKey }

export type Term = {
  /** Nome del mandato, quando ne ha uno (es. "1° Direttivo"): its key in `people.terms` */
  title?: TermKey
  from?: When
  to?: When
  /** Il sito precedente riporta solo il mese di nomina, senza fine */
  appointedOnly?: boolean
  /** Anno accademico del mandato, "2026/27": per i team, che cambiano ad annate. Si mostra "2026 – 2027" */
  academicYear?: `${number}/${number}`
  current?: boolean
  people: Holder[]
}

/** Un incarico di una persona: la carica (senza, non ancora comunicata) e quando l'ha avuta */
export type Office = {
  role?: RoleKey
  from?: When
  to?: When
  current?: boolean
}

/** Una persona in un organo, dalla nomina alla fine del mandato, con gli incarichi che ha avuto in ordine */
export type Tenure = {
  name: string
  offices: Office[]
}

export type Area = {
  /** Its name in `people.areas` */
  key: AreaKey
  terms: Term[]
  /** The team on /team this area became, for the areas still running */
  teamId?: string
  /** What the area was called before it became a team, in `people.formerNames` */
  formerNames?: FormerNameKey[]
  /** How an area without a team ended, when we know, in `people.notes` */
  note?: NoteKey
}

/** A degree programme and its admin leads. Programme names are proper names: they stay as they are */
export type Course = { name: string; terms: Term[] }

const year = (when: When) => when.slice(0, 4)

/** How a term still in office reads: from a year ("2024 – oggi"), or alone when its start is unknown ("Oggi") */
export type PresentWords = { since: (start: string) => string; now: string }

const ITALIAN_PRESENT: PresentWords = { since: (start) => `${start} – oggi`, now: "Oggi" }

/**
 * Only years, the same way everywhere: "2016 – 2018", "2023", and "2024 – oggi" for the term in office. An academic
 * year "2025/26" reads "2025 – 2026". Months stay in the data but are not shown. Components pass the words of the
 * page's language: `usePeopleText().period(term)` does it for them.
 */
export function formatPeriod(
  { from, to, academicYear, current }: Pick<Term, "from" | "to" | "academicYear" | "current">,
  present: PresentWords = ITALIAN_PRESENT
) {
  const start = academicYear?.slice(0, 4) ?? (from && year(from))
  if (current) return start ? present.since(start) : present.now
  if (academicYear) return `${start} – ${Number(start) + 1}`
  if (!from) return ""
  if (!to || year(from) === year(to)) return year(from)
  return `${year(from)} – ${year(to)}`
}

/**
 * The register's texts in the page's language: `const people = usePeopleText()`, then `people.name(holder)`,
 * `people.role(holder.role)`, `people.term(term.title)`, `people.area(area.key)`, `people.formerName(key)`,
 * `people.note(area.note)` and `people.period(term)`.
 */
export function usePeopleText() {
  const t = useTranslations("people")
  const present: PresentWords = { since: (start) => t("period.since", { start }), now: t("period.now") }
  return {
    name: (holder: Holder) => holder.name ?? t("secret"),
    role: (key: RoleKey) => t(`roles.${key}`),
    term: (key: TermKey) => t(`terms.${key}`),
    area: (key: AreaKey) => t(`areas.${key}`),
    formerName: (key: FormerNameKey) => t(`formerNames.${key}`),
    note: (key: NoteKey) => t(`notes.${key}`),
    period: (term: Pick<Term, "from" | "to" | "academicYear" | "current">) => formatPeriod(term, present),
  }
}

export function currentTerm(terms: Term[]) {
  return terms.find((term) => term.current)
}

/* -------------------------------------------------------------------------------------------------------------- */
/* Prima dell'associazione                                                                                         */
/* -------------------------------------------------------------------------------------------------------------- */

export const founders: Term = {
  from: "2016-08",
  people: [
    { name: "Federico Armellini", role: "founderAndCreator" },
    { name: "Carlo Giovani", role: "cofounder" },
    { name: "Nicolò Rovaris", role: "cofounder" },
  ],
}

/** Le due figure di garanzia del Consiglio degli Admin, prima dell'associazione */
export const guarantors: Term[] = [
  { from: "2016-08", to: "2020-09", people: [{ name: "Federico Armellini" }, { name: "Carlo Giovani" }] },
  { from: "2020-09", appointedOnly: true, people: [{ name: "Elia Maggioni" }] },
  { from: "2020-09", to: "2022-03", people: [{ name: "Tecla Trifilò" }] },
  { from: "2022-04", appointedOnly: true, people: [{ name: "Raif Muhammad" }] },
]

/* -------------------------------------------------------------------------------------------------------------- */
/* Organi dell'associazione                                                                                        */
/* -------------------------------------------------------------------------------------------------------------- */

/** I Direttivi passati. Quello in carica, con i ritratti, è `boardMembers` in components/storia/constants. */
export const pastBoards: Term[] = [
  {
    title: "board1",
    from: "2022-10",
    to: "2023-04",
    people: [
      { name: "Elia Maggioni", role: "presidentAndTreasurer" },
      { name: "Raif Muhammad", role: "vicePresident" },
      { name: "Diego Aldarese", role: "secretary" },
      { name: "Federico Armellini", role: "boardMember" },
      { name: "Luca Cattaneo", role: "boardMember" },
      { name: "Fabrizio Vasconi", role: "boardMember" },
      { name: "Giulia La Ferla", role: "boardMember" },
    ],
  },
  {
    title: "board2",
    from: "2023-04",
    to: "2024-11",
    people: [
      { name: "Raif Muhammad", role: "president" },
      { name: "Tommaso Morganti", role: "vicePresident" },
      { name: "Diego Aldarese", role: "treasurer" },
      { name: "Elia Maggioni", role: "secretaryFirstHalf" },
      { name: "Elia Falzoni", role: "secretarySecondHalf" },
      { name: "Giorgia Nanni", role: "boardMember" },
      { name: "Lucrezia Alparone", role: "boardMember" },
    ],
  },
  {
    title: "board3",
    from: "2024-11",
    to: "2026-12",
    people: [
      { name: "Elisabeta Hoxhaj", role: "president" },
      { name: "Alessandro Gabbini", role: "vicePresident" },
      { name: "Gabriele Viganò", role: "treasurer" },
      { name: "Lorenzo Corallo", role: "secretary" },
      { name: "Elia Falzoni", role: "boardMember" },
      { name: "Ale He", role: "boardMember" },
      { name: "Tommaso Morganti", role: "boardMember" },
    ],
  },
]

export const currentBoard: Term = { title: "board4", from: "2026-12", current: true, people: [] }

/**
 * Chi è stato nel Collegio dei Probiviri, in ordine di nomina. Il Collegio non ha mandati numerati: ogni componente ha
 * il suo, dalla nomina alla fine, e lo si segna qui con gli incarichi che ha avuto in ordine. Quando una carica cambia,
 * chiudi l'incarico con `to` e aggiungine uno nuovo; un componente nuovo va in fondo.
 */
export const arbiters: Tenure[] = [
  { name: "Federico Armellini", offices: [{ role: "president", from: "2023-03", to: "2023-06" }] },
  {
    name: "Fabrizio Vasconi",
    offices: [
      { role: "secretary", from: "2023-03", to: "2023-06" },
      { role: "president", from: "2023-06", to: "2024-07" },
    ],
  },
  { name: "Luca Cattaneo", offices: [{ role: "secretary", from: "2023-06", to: "2024-07" }] },
  // Dei componenti che seguono si sa solo l'anno di nomina e di fine
  {
    name: "Giulia La Ferla",
    offices: [
      { from: "2023", to: "2024" },
      { role: "secretary", from: "2024", to: "2026" },
    ],
  },
  { name: "Giacomo Marra", offices: [{ role: "president", from: "2024", current: true }] },
  {
    name: "Nicolò Rovaris",
    offices: [
      { from: "2024", to: "2026" },
      { role: "secretary", from: "2026", current: true },
    ],
  },
  // La sua carica interna non è stata comunicata: si aggiunge con `role`
  { name: "Luca Riva", offices: [{ from: "2024", current: true }] },
]

/** Chi è nel Collegio oggi, con la carica che ha */
export const currentArbiters: Holder[] = arbiters.flatMap(({ name, offices }) => {
  const last = offices.at(-1)
  return last?.current ? [{ name, role: last.role }] : []
})

/* -------------------------------------------------------------------------------------------------------------- */
/* Deleghe, dipartimenti e team                                                                                   */
/* -------------------------------------------------------------------------------------------------------------- */

/**
 * In ordine di pagina: nella griglia a due colonne le storie lunghe stanno accanto (IT ed Events), poi le corte.
 * Ogni area con chi l'ha seguita: prima le deleghe, poi i dipartimenti (da dicembre 2024), oggi confluiti nei quattro
 * team di /team. Le aree senza `teamId` sono concluse; quelle di cui non sappiamo dove siano confluite restano a sé.
 */
export const areas: Area[] = [
  {
    key: "it",
    teamId: "it",
    formerNames: ["innovationProjects"],
    terms: [
      { from: "2020-09", to: "2020-09", people: [{ name: "Federico Armellini", role: "delegate" }] },
      { from: "2020-09", to: "2021-10", people: [{ name: "Elia Maggioni", role: "delegate" }] },
      { from: "2021-10", to: "2022-10", people: [{ name: "Elia Maggioni", role: "delegate" }] },
      { from: "2023-04", to: "2024-12", people: [{ name: "Tommaso Morganti", role: "head" }] },
      {
        from: "2024-12",
        // Fino ai team lead del 2025/26: il mese esatto non è noto
        to: "2025-09",
        people: [
          { name: "Lorenzo Corallo", role: "head" },
          { name: "Tommaso Morganti", role: "deputy" },
        ],
      },
      {
        academicYear: "2025/26",
        people: [
          { name: "Lorenzo Corallo", role: "teamLead" },
          { name: "Tommaso Morganti", role: "teamLead" },
        ],
      },
      {
        academicYear: "2026/27",
        current: true,
        people: [{ name: "Lorenzo Corallo", role: "teamLead" }],
      },
    ],
  },
  {
    key: "eventsPartnership",
    teamId: "events-partnership",
    formerNames: ["eventsPartnership"],
    terms: [
      { from: "2016-08", to: "2018-08", people: [{ name: "Carlo Giovani", role: "delegate" }] },
      {
        from: "2019-10",
        to: "2021-04",
        people: [
          { name: "Raif Muhammad", role: "delegate" },
          { name: "Gabriele Auriemma", role: "delegate" },
        ],
      },
      { from: "2021-06", to: "2022-06", people: [{ name: "Diego Aldarese", role: "delegate" }] },
      { from: "2022-09", to: "2023-04", people: [{ name: "Diego Aldarese", role: "head" }] },
      { from: "2023-04", to: "2024-12", people: [{ name: "Diego Aldarese", role: "head" }] },
      {
        from: "2024-12",
        // Fino ai team lead del 2025/26: il mese esatto non è noto
        to: "2025-09",
        people: [
          { name: "Gabriele Viganò", role: "head" },
          { name: "Giorgia Nanni", role: "deputy" },
          { name: "Chiara Maiutto", role: "deputy" },
        ],
      },
      {
        academicYear: "2025/26",
        people: [
          { name: "Gabriele Viganò", role: "teamLead" },
          { name: "Lucia Capuano", role: "teamLead" },
        ],
      },
      {
        academicYear: "2026/27",
        current: true,
        people: [{ name: "Gabriele Viganò", role: "teamLead" }],
      },
    ],
  },
  {
    key: "designMarketing",
    teamId: "design-marketing",
    formerNames: ["social", "socialMarketing"],
    terms: [
      { from: "2022-09", to: "2023-04", people: [{ name: "Giulia La Ferla", role: "head" }] },
      { from: "2023-04", to: "2024-12", people: [{ name: "Giorgia Nanni", role: "head" }] },
      {
        from: "2024-12",
        // Fino ai team lead del 2025/26: il mese esatto non è noto
        to: "2025-09",
        people: [
          { name: "Giulia Messina", role: "head" },
          { name: "Giorgia Nanni", role: "deputy" },
        ],
      },
      {
        academicYear: "2025/26",
        people: [{ name: "Raffaele Tiziano Andolina", role: "teamLead" }],
      },
      {
        academicYear: "2026/27",
        current: true,
        people: [{ name: "Raffaele Tiziano Andolina", role: "teamLead" }],
      },
    ],
  },
  {
    key: "hr",
    teamId: "hr",
    formerNames: ["internalManagement"],
    terms: [
      { from: "2023-04", to: "2024-12", people: [{ name: "Alice Carosi", role: "head" }] },
      {
        from: "2024-12",
        // Fino ai team lead del 2025/26: il mese esatto non è noto
        to: "2025-09",
        people: [
          { name: "Hui He (Ale)", role: "head" },
          { name: "Elisabeta Hoxhaj", role: "deputy" },
        ],
      },
      {
        academicYear: "2025/26",
        people: [{ name: "Matteo Zenti", role: "teamLead" }],
      },
      {
        academicYear: "2026/27",
        current: true,
        people: [{ name: "Elisa Freddi", role: "teamLead" }],
      },
    ],
  },
  {
    key: "internalCommunication",
    terms: [
      { from: "2016-08", to: "2018-08", people: [{ name: "Federico Armellini", role: "delegate" }] },
      { from: "2018-01", to: "2019-10", people: [{ name: "Tecla Trifilò", role: "delegate" }] },
      { from: "2019-10", to: "2021-04", people: [{ name: "Peru Larrabeiti", role: "delegate" }] },
      { from: "2021-06", to: "2022-06", people: [{ name: "Raif Muhammad", role: "delegate" }] },
      { from: "2022-09", to: "2023-04", people: [{ name: "Raif Muhammad", role: "head" }] },
    ],
  },
  {
    // Il sito precedente non dice in quale team sia confluito
    key: "institutionalRelations",
    note: "departmentUntilTeams",
    terms: [
      { from: "2023-04", to: "2024-04", people: [{ name: "Elia Maggioni", role: "head" }] },
      { from: "2024-04", to: "2024-12", people: [{ name: "Tommaso Morganti", role: "head" }] },
      {
        from: "2024-12",
        // Fino ai team lead del 2025/26: il mese esatto non è noto
        to: "2025-09",
        people: [
          { name: "Elisabeta Hoxhaj", role: "head" },
          { name: "Elia Falzoni", role: "deputy" },
        ],
      },
    ],
  },
  {
    key: "externalCommunication",
    terms: [
      { from: "2016-08", to: "2018-08", people: [{ name: "Carlo Giovani", role: "delegate" }] },
      { from: "2021-06", to: "2022-02", people: [{ name: "Fabrizio Vasconi", role: "delegate" }] },
    ],
  },
]

/** Who leads a team on /team today, from the area it grew out of */
export function teamLeads(teamId: string) {
  return currentTerm(areas.find((area) => area.teamId === teamId)?.terms ?? [])?.people ?? []
}

/* -------------------------------------------------------------------------------------------------------------- */
/* Capi admin dei corsi                                                                                            */
/* -------------------------------------------------------------------------------------------------------------- */

function admin(name: string, from: Month, to?: Month): Term {
  return to ? { from, to, people: [{ name }] } : { from, appointedOnly: true, people: [{ name }] }
}

/** I responsabili admin di ogni corso, fino alle ultime nomine del sito precedente (settembre 2022). */
export const courseAdmins: Course[] = [
  {
    name: "Design degli Interni",
    terms: [admin("Riccardo Serra", "2019-10", "2021-04"), admin("Yu Xingping Angela", "2022-09")],
  },
  {
    name: "Design del Prodotto",
    terms: [admin("Marco Tintori", "2022-09")],
  },
  {
    name: "Design della Comunicazione",
    terms: [admin("Marco Tintori", "2019-10", "2021-04"), admin("Giovanni Malausa", "2022-09")],
  },
  {
    name: "Design della Moda",
    terms: [admin("Letizia Bosco", "2019-10", "2021-04"), admin("Marco Tintori", "2022-09")],
  },
  {
    name: "Geoinformatics Engineering",
    terms: [admin("Mirko Calcaterra", "2022-09")],
  },
  {
    name: "Ingegneria Aerospaziale",
    terms: [
      admin("Raif Muhammad", "2019-10", "2021-04"),
      admin("Raif Muhammad", "2021-06", "2022-06"),
      admin("Raif Muhammad", "2022-09"),
    ],
  },
  {
    name: "Ingegneria Ambientale",
    terms: [admin("Flavio Carta", "2022-09")],
  },
  {
    name: "Ingegneria Biomedica",
    terms: [
      admin("Giada Chiametti", "2019-10", "2021-04"),
      admin("Edoardo Corti", "2020-12", "2021-12"),
      admin("Elena Capurro", "2022-01", "2022-09"),
      admin("Elena Capurro", "2022-09"),
    ],
  },
  {
    name: "Ingegneria Chimica",
    terms: [
      admin("Francesca Marra", "2019-10", "2021-04"),
      admin("Veronica Marrocu", "2021-06", "2022-06"),
      admin("Veronica Marrocu", "2022-09"),
    ],
  },
  {
    name: "Ingegneria Civile",
    terms: [
      admin("Andrea Zito", "2019-10", "2021-04"),
      admin("Piera Candita", "2021-06", "2022-06"),
      admin("Piera Candita", "2022-09"),
    ],
  },
  {
    name: "Ingegneria dei Materiali",
    terms: [
      admin("Antonio Acierno", "2019-10", "2021-04"),
      admin("Giada Martinoia", "2020-09", "2021-10"),
      admin("Francesca Speriani", "2022-09"),
    ],
  },
  {
    name: "Ingegneria dell’Automazione",
    terms: [
      admin("Daniele di Francesco", "2019-10", "2021-04"),
      admin("Diego Aldarese", "2021-05", "2022-05"),
      admin("Diego Aldarese", "2022-09"),
    ],
  },
  {
    name: "Ingegneria delle Telecomunicazioni",
    terms: [
      admin("Marco Leo Porro", "2019-10", "2021-04"),
      admin("Ramkumar Ramadoss", "2020-10", "2021-10"),
      admin("Andrea Corcella", "2021-04", "2022-04"),
    ],
  },
  {
    name: "Ingegneria Edile",
    terms: [admin("Matteo Vitelli", "2019-10", "2021-04"), admin("Camilla Massucci", "2022-09")],
  },
  {
    name: "Ingegneria Elettrica",
    terms: [admin("Alberto Fattori", "2019-10", "2021-04"), admin("Gianmarco Cocchi", "2021-05", "2022-05")],
  },
  {
    name: "Ingegneria Elettronica",
    terms: [
      admin("Giacomo Tombolan", "2019-10", "2021-04"),
      admin("Eric Di Luca", "2021-05", "2022-05"),
      admin("Eric Di Luca", "2022-09"),
    ],
  },
  {
    name: "Ingegneria Energetica",
    terms: [
      admin("Giovanni Oteri", "2019-10", "2021-04"),
      admin("Giovanni Oteri", "2021-06", "2022-06"),
      admin("Raif Muhammad", "2022-09"),
    ],
  },
  {
    name: "Ingegneria Fisica",
    terms: [
      admin("Gabriele Auriemma", "2019-10", "2021-04"),
      admin("Alessandro Baserga", "2021-05", "2022-05"),
      admin("Giovanni Zhang", "2022-04"),
    ],
  },
  {
    name: "Ingegneria Gestionale",
    terms: [
      admin("Peru Larrabeiti", "2019-10", "2021-04"),
      admin("Fabrizio Vasconi", "2021-06", "2022-06"),
      admin("Alice Carosi", "2022-09"),
    ],
  },
  {
    name: "Ingegneria Informatica",
    terms: [
      admin("Federico Armellini", "2016-08", "2018-08"),
      admin("Mirko de Vita", "2019-10", "2021-04"),
      admin("Marco di Gennaro", "2020-09", "2021-09"),
      admin("Jovana Babović", "2021-10", "2022-03"),
      admin("Francesco Puddu", "2022-02", "2023-02"),
    ],
  },
  {
    name: "Ingegneria Matematica",
    terms: [
      admin("Luca Sosta", "2020-03", "2021-07"),
      admin("Lucrezia Alparone", "2021-06", "2022-06"),
      admin("Lucrezia Alparone", "2022-09"),
    ],
  },
  {
    name: "Ingegneria Meccanica",
    terms: [
      admin("Laurens Lanzillo", "2019-10", "2021-04"),
      admin("Laurens Lanzillo", "2021-06", "2022-06"),
      admin("Mercedes Alazraki", "2022-09"),
    ],
  },
  {
    name: "Management of Built Environment",
    terms: [admin("Bruna Lleshi", "2021-05", "2022-05"), admin("Bruna Lleshi", "2022-09")],
  },
  {
    name: "Mobility Engineering",
    terms: [
      admin("Luca Cattaneo", "2021-03", "2022-03"),
      admin("Luca Cattaneo", "2022-03", "2022-09"),
      admin("Luca Cattaneo", "2022-09"),
    ],
  },
  {
    name: "Music and Acoustic Engineering",
    terms: [
      admin("Cecilia Marson", "2020-03", "2021-07"),
      admin("Michele Perrone", "2022-04"),
      admin("Antonio Rizzitiello", "2022-09"),
    ],
  },
  {
    name: "Nuclear Engineering",
    terms: [admin("Pier Ombrini", "2020-11", "2021-06"), admin("Raif Muhammad", "2022-09")],
  },
  {
    name: "Progettazione dell’Architettura",
    terms: [admin("Bruna Lleshi", "2022-09")],
  },
  {
    name: "Urbanistica",
    terms: [admin("Alice Simionato", "2021-06", "2022-06"), admin("Matteo Fiorentino", "2022-09")],
  },
]
