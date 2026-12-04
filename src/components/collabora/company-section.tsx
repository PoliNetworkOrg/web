import { useTranslations } from "use-intl"
import companyImage from "@/assets/images/collabora_company.jpg?img"
import { PhotoShapes } from "@/components/shapes"
import { PhotoSection } from "./photo-section"
import { highlight } from "./section"

export function CompanySection() {
  const t = useTranslations("collabora.company")
  return (
    <PhotoSection
      title={t("title")}
      image={companyImage}
      frameClassName="aspect-[354/209] md:aspect-[611/366]"
      imageClassName="top-[-8.25%] left-[-5.78%] h-[117.41%] w-[105.65%] md:top-[-3.11%] md:left-0 md:h-[111.16%] md:w-[100.03%]"
      decorations={
        <PhotoShapes
          desktop={{
            width: 611,
            height: 366,
            shapes: [
              { variant: "small-blue", x: 565, y: 322, w: 248, h: 248 },
              { variant: "big-teal", x: -61, y: 119, w: 684, h: 684 },
              { variant: "looper", x: 324.5, y: 261.6, w: 750, h: 727.4, matrix: [0.5, -0.866, 0.866, 0.5] },
            ],
          }}
          mobile={{
            width: 354,
            height: 209,
            shapes: [
              { variant: "small-blue", x: 332.2, y: 159.9, w: 148.4, h: 148.4 },
              { variant: "big-teal", x: -42.4, y: -39.4, w: 409.3, h: 409.3 },
              { variant: "looper", x: 188.3, y: 123.8, w: 448.8, h: 435.3, matrix: [0.5, -0.866, 0.866, 0.5] },
            ],
          }}
        />
      }
      photoFirst
    >
      <p>{t.rich("access", { blue: highlight })}</p>
      <p>{t.rich("proposals", { blue: highlight })}</p>
    </PhotoSection>
  )
}
