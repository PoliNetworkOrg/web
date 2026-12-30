import { PhotoWall } from "@/components/photo-wall"
import { boardMembers } from "@/components/storia/constants"
import { BoardMemberCard } from "@/components/structure/board-member-card"

/** The Direttivo's portraits: all together where there is room, a wall to walk along on phones. */
export function BoardGallery() {
  return (
    <>
      <PhotoWall
        items={boardMembers}
        getKey={(member) => member.name}
        // Out to the edges of the screen, over the page's gutters
        className="-mx-6 sm:-mx-10 [--wall-width:60] md:hidden sm:[--wall-width:38]"
        render={(member) => <BoardMemberCard member={member} sizes="224px" className="mx-auto max-w-none" />}
      />
      <ul className="mx-auto hidden w-full max-w-242 flex-wrap justify-center gap-6 md:flex">
        {boardMembers.map((member) => (
          <li key={member.name} className="max-w-56 basis-[calc((100%-72px)/4)]">
            <BoardMemberCard member={member} sizes="(max-width: 1279px) 25vw, 224px" />
          </li>
        ))}
      </ul>
    </>
  )
}
