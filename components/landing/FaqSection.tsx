import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { LANDING_FAQS } from "./landing-data";

export function FaqSection() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="border-t bg-muted/30 py-16 sm:py-20">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <h2
          id="faq-heading"
          className="mb-8 text-center text-3xl font-bold tracking-tight sm:text-4xl">
          FAQ
        </h2>

        <Accordion
          type="single"
          collapsible
          className="rounded-lg border bg-card px-5">
          {LANDING_FAQS.map((faq, index) => (
            <AccordionItem
              key={faq.question}
              value={`faq-${index}`}
              className={index === LANDING_FAQS.length - 1 ? "border-b-0" : ""}>
              <AccordionTrigger className="text-left text-sm font-medium hover:no-underline sm:text-base">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
