import { createIsland, whenReached } from "@/components/island";
import { Reveal } from "@/components/motion/Reveal";
import { useI18n } from "@/i18n";
import { renderInline } from "@/lib/markdown";

/** The list of questions, and Base UI's accordion with it: below the first screen, so fetched when reached for. */
export const loadFaqList = whenReached(
  () => true,
  () => import("@/components/sections/faq-list"),
);

const FaqList = createIsland(loadFaqList, (List) => <List />);

/** The questions people ask before they download. */
export function FaqSection() {
  const { t } = useI18n();

  return (
    <section
      aria-labelledby="faq-title"
      className="bg-grouped py-24 transition-colors duration-300 sm:py-36"
    >
      <Reveal className="container-page">
        <div className="mx-auto max-w-[44rem]">
          <header className="text-center">
            <p className="text-sm font-semibold text-accent-text">{t("faq.eyebrow")}</p>
            <h2 id="faq-title" className="mt-3 text-title font-semibold">
              {t("faq.title")}
            </h2>
          </header>

          <FaqList />

          <p className="mt-8 text-center text-sm text-label-2">{renderInline(t("faq.more"))}</p>
        </div>
      </Reveal>
    </section>
  );
}
