import { FiUser, FiUserCheck, FiUsers } from "react-icons/fi"
import telegram from "@/assets/icons/telegram-gradient.svg?img"
import lorenzo from "@/assets/images/storia/lorenzo-corallo.jpg?img"
import type { StaticImage } from "@/components/image"

// Contenuti del design Figma “La nostra storia”, nodo 5368:5885.
export const milestones = [
  {
    year: "2016",
    icon: FiUser,
    description:
      "Nasce il primo gruppo per rispondere a una necessità semplice: trovare informazioni e parlare con i compagni di corso.",
  },
  {
    year: "2017",
    icon: telegram.src,
    description: "I gruppi si moltiplicano su Telegram e WhatsApp e iniziamo a coprire tutti i corsi di laurea.",
  },
  {
    year: "2022",
    icon: FiUserCheck,
    description: "PoliNetwork diventa un’APS-ETS, con un direttivo eletto e una struttura ancora più democratica.",
  },
  {
    year: "Oggi",
    icon: FiUsers,
    description:
      "Oltre 200 admin volontari e una community che accompagna ogni giorno migliaia di studenti del Politecnico di Milano.",
  },
] as const

export const chapters = [
  {
    title: "Costruire la rete",
    subtitle: "Dal primo gruppo a una rete per tutti i corsi.",
    description:
      "Il primo gruppo diventa la base per crearne altri. Arrivano i primi admin e volontari e il modello viene testato su Informatica, con gruppi divisi per scaglione. Il test funziona e, dal dicembre successivo, la struttura viene estesa a tutti i corsi, su Telegram e WhatsApp, mesi prima dell’inizio delle lezioni.",
  },
  {
    title: "Trovare il nostro spazio",
    subtitle: "Crescere senza perdere la nostra identità.",
    description:
      "All’inizio PoliNetwork è una realtà piccola e cerca collaborazione con le community già presenti al Politecnico. Con la crescita del network, quegli accordi diventano sempre meno necessari e nascono regole interne più chiare.",
  },
  {
    title: "Il Consiglio degli Admin",
    subtitle: "Da cinque persone a una struttura rappresentativa.",
    description:
      "All’inizio sono cinque persone a coordinare il network. Dopo circa un anno nasce il Consiglio degli Admin, con un rappresentante per ogni corso e due figure di garanzia. Nel tempo il Consiglio cambia quattro volte: la struttura resta, le persone passano il testimone. È anche qui che nascono le prime responsabilità dedicate a IT, comunicazione, eventi e gestione delle persone.",
  },
  {
    title: "Dai dipartimenti ai team",
    subtitle: "Da persone che fanno tutto a persone che lavorano insieme.",
    description:
      "Con la crescita nascono i primi dipartimenti: IT, HR, eventi, gestione interna, social media e marketing. Arrivano processi più strutturati, il recruiting e nuovi eventi. La rete supera i 200 admin attivi e i dipartimenti diventano la base dei team di oggi.",
  },
  {
    title: "2022: l’associazione",
    subtitle: "Il network diventa un’associazione.",
    description:
      "Dopo circa un anno di lavoro sullo Statuto, nel luglio 2022 nasce PoliNetwork APS, iscritta al RUNTS come Ente del Terzo Settore. Il Consiglio degli Admin lascia il posto al Consiglio Direttivo, nasce il Collegio dei Probiviri e le regole che prima dipendevano dalle persone diventano parte della struttura.",
  },
  {
    title: "L’albo, ancora",
    subtitle: "Un obiettivo che resta aperto.",
    description:
      "PoliNetwork è APS-ETS e iscritta al RUNTS, ma non è ancora nell’albo delle associazioni studentesche del Politecnico. La forma scelta non è prevista dal regolamento dell’Ateneo. È un obiettivo ancora da raggiungere.",
  },
] as const

export type BoardMember = {
  name: string
  role: string
  /** The portrait and its crop in the card; without one the card shows the member's initials */
  image?: StaticImage
  crop?: string
  /** The member's LinkedIn profile: when set, the portrait links to it */
  linkedin?: string
}

// The Direttivo 4, in office from December 2026. Only Lorenzo Corallo has a portrait yet (from the previous board): the
// others show their initials until theirs arrive. Each portrait links to linkedin.com/in/name-surname; when someone's
// profile has another address, use theirs
export const boardMembers: BoardMember[] = [
  { name: "Matteo Zenti", role: "Presidente" },
  {
    name: "Lorenzo Corallo",
    role: "Vicepresidente",
    image: lorenzo,
    crop: "-top-[8.82%] left-[-0.03%] h-[127.91%] w-full",
    linkedin: "https://www.linkedin.com/in/lorenzocorallo/",
  },
  { name: "Bianca Ianosel", role: "Segretario" },
  { name: "Aurora Mali", role: "Tesoriere" },
  { name: "Raffaele Viglione", role: "" },
  { name: "Raffaele Andolina", role: "" },
  { name: "Eliana Bacila", role: "" },
]

// The portraits above are the board in office; its term and the past boards are in lib/people
