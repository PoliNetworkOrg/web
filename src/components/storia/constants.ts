import { FiUser, FiUserCheck, FiUsers } from "react-icons/fi"
import telegram from "@/assets/icons/telegram-gradient.svg?img"
import ale from "@/assets/images/storia/ale-he.jpg?img"
import alessandro from "@/assets/images/storia/alessandro-gabbini.jpg?img"
import elia from "@/assets/images/storia/elia-falzoni.jpg?img"
import elisabeta from "@/assets/images/storia/elisabeta-hoxhaj.jpg?img"
import gabriele from "@/assets/images/storia/gabriele-vigano.jpg?img"
import lorenzo from "@/assets/images/storia/lorenzo-corallo.jpg?img"
import tommaso from "@/assets/images/storia/tommaso-morganti.jpg?img"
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

/** The Direttivo 3's portraits (2024 – 2026): its tab in Storia keeps them, as it showed them while in office */
const thirdBoardMembers: BoardMember[] = [
  {
    name: "Elisabeta Hoxhaj",
    role: "Presidente",
    image: elisabeta,
    crop: "-top-[6.05%] left-[-3.77%] h-[131.91%] w-[103.59%]",
    linkedin: "https://www.linkedin.com/in/elisabeta-hoxhaj-219a14323/",
  },
  {
    name: "Alessandro Gabbini",
    role: "Vicepresidente",
    image: alessandro,
    crop: "-top-[10.85%] left-[-0.16%] h-[127.91%] w-full",
    linkedin: "https://www.linkedin.com/in/alessandro-gabbini-7596b3311/",
  },
  {
    name: "Gabriele Viganò",
    role: "Tesoriere",
    image: gabriele,
    crop: "-top-[8.21%] left-[0.2%] h-[127.48%] w-[99.66%]",
    linkedin: "https://www.linkedin.com/in/viganogabriele/",
  },
  {
    name: "Lorenzo Corallo",
    role: "Segretario",
    image: lorenzo,
    crop: "-top-[8.82%] left-[-0.03%] h-[127.91%] w-full",
    linkedin: "https://www.linkedin.com/in/lorenzocorallo/",
  },
  {
    name: "Elia Falzoni",
    role: "",
    image: elia,
    crop: "-top-[6.96%] left-0 h-[127.34%] w-full",
    linkedin: "https://www.linkedin.com/in/elia-falzoni",
  },
  {
    name: "Ale He",
    role: "",
    image: ale,
    crop: "-top-[8.01%] left-[0.22%] h-[127.06%] w-[99.78%]",
    linkedin: "https://www.linkedin.com/in/ale-he",
  },
  {
    name: "Tommaso Morganti",
    role: "",
    image: tommaso,
    crop: "-top-[5.9%] left-0 h-[127.34%] w-full",
    linkedin: "https://www.linkedin.com/in/tommaso-morganti",
  },
]

/** The boards with portraits, by their title in lib/people: the one in office and the past ones that had them */
export const boardPortraits: Record<string, BoardMember[]> = {
  "Direttivo 3": thirdBoardMembers,
  "Direttivo 4": boardMembers,
}

/** What each of those boards focuses on, beside its portraits */
export const boardFocus: Record<string, string> = {
  "Direttivo 3":
    "Si concentra sul rafforzamento della struttura, sull’evoluzione dei servizi e sullo sviluppo di nuovi progetti per la community.",
  "Direttivo 4":
    "Si concentra sul proseguire la ristrutturazione dell’associazione, sul far crescere il numero dei membri e sullo sviluppo di nuove partnership.",
}

// The portraits above are the board in office; its term and the past boards are in lib/people
