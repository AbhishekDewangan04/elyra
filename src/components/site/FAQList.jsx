import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { FAQS } from "@/lib/faq";

export default function FAQList({ items = FAQS }) {
  return (
    <Accordion type="single" collapsible className="w-full">
      {items.map((item) => (
        <AccordionItem key={item.q} value={item.q} className="border-line">
          <AccordionTrigger className="py-5 text-left font-heading text-[14.5px] font-semibold text-ink hover:no-underline">
            {item.q}
          </AccordionTrigger>
          <AccordionContent className="pb-5 text-[13.5px] leading-relaxed text-ink-soft">{item.a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}