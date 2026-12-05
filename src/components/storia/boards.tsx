import { useTranslations } from "use-intl"
import { Glass } from "@/components/glass"
import { CONTAINER, SECTION_TITLE } from "@/components/layout/page"
import { Roster } from "@/components/people/roster"
import { RevealGroup } from "@/components/reveal"
import { BoardMemberCard } from "@/components/structure/board-member-card"
import TabsNavigation from "@/components/tabs"
import { Tabs } from "@/components/tabs/tabs"
import { TabsContent } from "@/components/tabs/tabs-content"
import { currentBoard, pastBoards, usePeopleText } from "@/lib/people"
import { boardPortraits } from "./constants"

/** The boards in order, the one in office last: its tab opens first */
const boards = [...pastBoards, currentBoard]
const CURRENT = currentBoard.title ?? ""

export function Boards() {
  const t = useTranslations("storia.boards")
  const text = usePeopleText()
  return (
    <RevealGroup as="section" id="direttivi" className={`${CONTAINER} flex scroll-mt-36 flex-col gap-8 md:gap-10`}>
      <h2 className={`${SECTION_TITLE} max-lg:text-center`}>{t("title")}</h2>
      <Tabs defaultValue={CURRENT} className="gap-12">
        <TabsNavigation
          items={boards.map((board) => ({
            value: board.title ?? "",
            label: board.title ? text.term(board.title) : "",
          }))}
        />
        {boards.map((board) => {
          // The board in office and the past ones that had portraits show them; the others, their names
          const portraits = board.title && boardPortraits[board.title]
          return (
            <TabsContent key={board.title} value={board.title ?? ""}>
              {portraits ? (
                <div className="grid items-start gap-10 xl:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]">
                  <div className="flex w-full flex-wrap justify-center gap-6">
                    {portraits.members.map((member) => (
                      <BoardMemberCard
                        key={member.name}
                        member={member}
                        sizes="(max-width: 639px) 45vw, (max-width: 1279px) 30vw, 224px"
                        className="sm:w-[calc((100%-48px)/3)] xl:w-[calc((100%-72px)/4)] min-[360px]:w-[calc((100%-24px)/2)]"
                      />
                    ))}
                  </div>
                  {/* How the board is chosen sits in the text beside the portraits, not as a caption under them */}
                  <div className="order-first flex flex-col gap-4 xl:order-last xl:pt-2">
                    <h3 className="typo-display-small text-balance">
                      {board.current ? t("current.title") : board.title && text.term(board.title)}
                    </h3>
                    <p className="typo-title-large bg-linear-to-b from-blue-secondary to-blue-primary bg-clip-text text-transparent">
                      {text.period(board)}
                    </p>
                    <p className="typo-body-large text-pretty">{t(`focus.${portraits.focus}`)}</p>
                    {/* How the board is elected is said once, under the board in office */}
                    {board.current && (
                      <p className="typo-body-large text-pretty">
                        {t.rich("current.election", {
                          accent: (chunks) => <span className="text-blue-secondary">{chunks}</span>,
                        })}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <Glass className="flex flex-col gap-6 rounded-rectangles border-white/50 bg-background-blur p-6 sm:p-8">
                  <div className="flex flex-col gap-2">
                    <h3 className="typo-headline-small">{board.title && text.term(board.title)}</h3>
                    <p className="typo-body-large text-text-secondary">{text.period(board)}</p>
                  </div>
                  <Roster people={board.people} />
                </Glass>
              )}
            </TabsContent>
          )
        })}
      </Tabs>
    </RevealGroup>
  )
}
