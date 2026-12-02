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
import type { RoleKey } from "@/lib/people"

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
  image: StaticImage
  crop: string
  /** The member's LinkedIn profile: when set, the portrait links to it */
  linkedin?: string
}

// Each portrait links to linkedin.com/in/name-surname; when someone's profile has another address, use theirs
export const boardMembers: BoardMember[] = [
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

// The portraits above are the board in office; its term and the past boards are in lib/people
