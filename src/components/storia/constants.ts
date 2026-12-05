import { FiUser, FiUserCheck, FiUsers } from "react-icons/fi"
import telegram from "@/assets/icons/telegram-gradient.svg?img"
import ale from "@/assets/images/storia/ale-he.jpg?img"
import alessandro from "@/assets/images/storia/alessandro-gabbini.jpg?img"
import aurora from "@/assets/images/storia/aurora-mali.jpg?img"
import bianca from "@/assets/images/storia/bianca-ianosel.jpg?img"
import elia from "@/assets/images/storia/elia-falzoni.jpg?img"
import eliana from "@/assets/images/storia/eliana-bacila.jpg?img"
import elisabeta from "@/assets/images/storia/elisabeta-hoxhaj.jpg?img"
import gabriele from "@/assets/images/storia/gabriele-vigano.jpg?img"
import lorenzo from "@/assets/images/storia/lorenzo-corallo.jpg?img"
import lorenzo2026 from "@/assets/images/storia/lorenzo-corallo-2026.jpg?img"
import matteo from "@/assets/images/storia/matteo-zenti.jpg?img"
import raffaeleAndolina from "@/assets/images/storia/raffaele-andolina.jpg?img"
import raffaeleViglione from "@/assets/images/storia/raffaele-viglione.jpg?img"
import tommaso from "@/assets/images/storia/tommaso-morganti.jpg?img"
import type { StaticImage } from "@/components/image"
import type { Messages } from "@/i18n/messages"
import type { RoleKey, TermKey } from "@/lib/people"

// Contenuti del design Figma “La nostra storia”, nodo 5368:5885.
export const milestones = [
  { key: "firstGroup", year: "2016", icon: FiUser },
  { key: "groupsMultiply", year: "2017", icon: telegram.src },
  { key: "association", year: "2022", icon: FiUserCheck },
  // No year: today
  { key: "today", year: null, icon: FiUsers },
] as const

/** The chapters in order; each one's visual is in `timeline.tsx` */
export const chapters = ["network", "space", "council", "teams", "association", "register"] as const

export type Chapter = (typeof chapters)[number]

export type BoardMember = {
  name: string
  /** In the `people.roles` messages; members without a role in the Direttivo have none */
  role?: RoleKey
  /** The portrait and its crop in the card; without one the card shows the member's initials */
  image?: StaticImage
  crop?: string
  /** The member's LinkedIn profile: when set, the portrait links to it */
  linkedin?: string
}

/** How the Direttivo 4's portraits, all cut at 2:3 around the face, sit in the card */
const BOARD4_CROP = "-top-[8%] left-0 h-[127.43%] w-full"

// The Direttivo 4, in office from December 2026, photographed at the assembly that elected it. Each portrait links to
// the member's LinkedIn profile
export const boardMembers: BoardMember[] = [
  {
    name: "Matteo Zenti",
    role: "president",
    image: matteo,
    crop: BOARD4_CROP,
    linkedin: "https://www.linkedin.com/in/matteo-zenti-926551383/",
  },
  {
    name: "Lorenzo Corallo",
    role: "vicePresident",
    image: lorenzo2026,
    crop: BOARD4_CROP,
    linkedin: "https://www.linkedin.com/in/lorenzocorallo/",
  },
  {
    name: "Bianca Ianosel",
    role: "secretary",
    image: bianca,
    crop: BOARD4_CROP,
    linkedin: "https://www.linkedin.com/in/bianca-roberta-ianosel/",
  },
  {
    name: "Aurora Mali",
    role: "treasurer",
    image: aurora,
    crop: BOARD4_CROP,
    linkedin: "https://www.linkedin.com/in/aurora-mali-616224424/",
  },
  {
    name: "Raffaele Viglione",
    image: raffaeleViglione,
    crop: BOARD4_CROP,
    linkedin: "https://www.linkedin.com/in/raffaele-viglione/",
  },
  {
    name: "Raffaele Andolina",
    image: raffaeleAndolina,
    crop: BOARD4_CROP,
    linkedin: "https://www.linkedin.com/in/raffaele-tiziano-andolina/",
  },
  {
    name: "Eliana Bacila",
    image: eliana,
    crop: BOARD4_CROP,
    linkedin: "https://www.linkedin.com/in/eliana-bacila-315368368/",
  },
]

/** The Direttivo 3's portraits (2024 – 2026): its tab in Storia keeps them, as it showed them while in office */
const thirdBoardMembers: BoardMember[] = [
  {
    name: "Elisabeta Hoxhaj",
    role: "president",
    image: elisabeta,
    crop: "-top-[6.05%] left-[-3.77%] h-[131.91%] w-[103.59%]",
    linkedin: "https://www.linkedin.com/in/elisabeta-hoxhaj-219a14323/",
  },
  {
    name: "Alessandro Gabbini",
    role: "vicePresident",
    image: alessandro,
    crop: "-top-[10.85%] left-[-0.16%] h-[127.91%] w-full",
    linkedin: "https://www.linkedin.com/in/alessandro-gabbini-7596b3311/",
  },
  {
    name: "Gabriele Viganò",
    role: "treasurer",
    image: gabriele,
    crop: "-top-[8.21%] left-[0.2%] h-[127.48%] w-[99.66%]",
    linkedin: "https://www.linkedin.com/in/viganogabriele/",
  },
  {
    name: "Lorenzo Corallo",
    role: "secretary",
    image: lorenzo,
    crop: "-top-[8.82%] left-[-0.03%] h-[127.91%] w-full",
    linkedin: "https://www.linkedin.com/in/lorenzocorallo/",
  },
  {
    name: "Elia Falzoni",
    image: elia,
    crop: "-top-[6.96%] left-0 h-[127.34%] w-full",
    linkedin: "https://www.linkedin.com/in/elia-falzoni",
  },
  {
    name: "Ale He",
    image: ale,
    crop: "-top-[8.01%] left-[0.22%] h-[127.06%] w-[99.78%]",
    linkedin: "https://www.linkedin.com/in/ale-he",
  },
  {
    name: "Tommaso Morganti",
    image: tommaso,
    crop: "-top-[5.9%] left-0 h-[127.34%] w-full",
    linkedin: "https://www.linkedin.com/in/tommaso-morganti",
  },
]

/** What a board with portraits focuses on, beside them: its key in `storia.boards.focus` */
type BoardFocusKey = keyof Messages["storia"]["boards"]["focus"]

/** The boards with portraits, by their title in lib/people: the one in office and the past ones that had them */
export const boardPortraits: Partial<Record<TermKey, { members: BoardMember[]; focus: BoardFocusKey }>> = {
  board3: { members: thirdBoardMembers, focus: "board3" },
  board4: { members: boardMembers, focus: "board4" },
}

// The portraits above are the board in office; its term and the past boards are in lib/people
