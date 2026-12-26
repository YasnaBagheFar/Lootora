import { useEffect } from "react"
import { useLocation } from "react-router"

import { LinkButton, Page, SectionTitle } from "@/components/app/parts"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { t } from "@/lib/i18n"
import { useStore } from "@/lib/store"
import { OrderList, orderStatus } from "@/pages/orders"

export function SupportPage() {
  const { hash } = useLocation()
  const delivered = useStore().orders.filter(
    (order) => orderStatus(order) === "delivered"
  )

  useEffect(() => {
    if (hash === "#returns")
      document.getElementById("returns")?.scrollIntoView()
  }, [hash])

  return (
    <Page title={t.support.title} text={t.support.text}>
      <section className="flex flex-col gap-2">
        <SectionTitle>{t.support.faq}</SectionTitle>
        <Accordion>
          {t.support.questions.map(([question, answer]) => (
            <AccordionItem key={question} value={question}>
              <AccordionTrigger>{question}</AccordionTrigger>
              <AccordionContent>{answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
      <section id="returns" className="flex scroll-mt-20 flex-col gap-3">
        <SectionTitle>{t.support.returns}</SectionTitle>
        <p className="text-muted-foreground">{t.support.returnsText}</p>
        {delivered.length ? (
          <OrderList orders={delivered} />
        ) : (
          <>
            <p>{t.support.noReturns}</p>
            <LinkButton
              to="/orders"
              variant="secondary"
              size="lg"
              className="w-fit"
            >
              {t.support.openOrders}
            </LinkButton>
          </>
        )}
      </section>
    </Page>
  )
}
