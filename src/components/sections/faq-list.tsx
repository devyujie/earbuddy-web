import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useI18n } from "@/i18n";
import { renderInline } from "@/lib/markdown";

/** The questions, by the key their question and answer share. */
const QUESTIONS = [
  "earbuds",
  "disturb",
  "smartscreen",
  "data",
  "platforms",
  "languages",
  "price",
] as const;

/**
 * The questions people ask before they download, each folded except the first.
 *
 * Its own island, so that Base UI's accordion is fetched once the page has settled and not with it. Until
 * then every question is on the page; only the opening of an answer waits for it.
 */
export default function FaqList() {
  const { t } = useI18n();

  return (
    <Accordion className="mt-10 border-t border-separator sm:mt-14" defaultValue={["faq-earbuds"]}>
      {QUESTIONS.map((question) => (
        <AccordionItem key={question} value={`faq-${question}`}>
          <AccordionTrigger className="py-5 text-[17px] font-semibold tracking-[-0.01em] hover:no-underline">
            {t(`faq.${question}.q`)}
          </AccordionTrigger>
          <AccordionContent className="pb-5 text-[15px] leading-relaxed text-label-2 [&_a]:text-accent-text [&_a]:underline-offset-4">
            {renderInline(t(`faq.${question}.a`))}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
