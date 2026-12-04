import { useTranslations } from "use-intl"
import { Accordion } from "@/components/accordion-association/accordion"
import { AccordionContent } from "@/components/accordion-association/accordion-content"
import { AccordionItem } from "@/components/accordion-association/accordion-item"
import { AccordionTrigger } from "@/components/accordion-association/accordion-trigger"
import { highlight } from "@/components/collabora/section"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { associationBodies } from "./constants"

export function AssociationBodies() {
  const t = useTranslations("struttura.bodies")
  return (
    <>
      <Accordion type="single" collapsible className="md:hidden">
        {associationBodies.map((body) => (
          <AccordionItem key={body.id} value={body.id} className="rounded-rectangles">
            <AccordionTrigger className="typo-title-large p-6">
              <span className="min-w-0">{t(`${body.key}.title`)}</span>
            </AccordionTrigger>
            <AccordionContent className="px-6 pb-6">
              {t.rich(`${body.key}.description`, { blue: highlight })}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <div className="hidden gap-6 md:grid md:grid-cols-2">
        {associationBodies.map((body) => (
          <Card key={body.id} className="h-auto w-full gap-6 border-white/50 p-6">
            <CardHeader>
              <CardTitle gradient={false} className="typo-headline-medium text-balance">
                {t(`${body.key}.title`)}
              </CardTitle>
            </CardHeader>
            <CardContent className="typo-body-large text-pretty">
              {t.rich(`${body.key}.description`, { blue: highlight })}
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  )
}
