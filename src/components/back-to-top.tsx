import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";

import { useI18n } from "@/i18n";
import { useAtHome } from "@/lib/use-address";
import { REDUCED_MOTION } from "@/lib/use-media-query";

/**
 * Whether the visitor has scrolled past the opening hero screen, observed via IntersectionObserver
 * with zero per-pixel scroll listeners.
 */
function usePastOpening() {
  const atHome = useAtHome();
  const [past, setPast] = useState(false);

  useEffect(() => {
    if (!atHome || typeof IntersectionObserver === "undefined") return;
    const hero = document.querySelector('section[aria-labelledby="hero-title"]');
    if (!hero) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setPast(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
      },
      { threshold: 0 },
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, [atHome]);

  return atHome && past;
}

/**
 * The way back to the top, at the bottom right of the page once the opening is out of sight. It is drawn the
 * moment it is needed and gone at the top, so it takes no room in the page as it is served.
 */
export function BackToTop() {
  const { t } = useI18n();
  if (!usePastOpening()) return null;

  return (
    <button
      type="button"
      aria-label={t("a11y.toTop")}
      onClick={() =>
        window.scrollTo({
          top: 0,
          // As the visitor moves or does not.
          behavior: window.matchMedia(REDUCED_MOTION).matches ? "auto" : "smooth",
        })
      }
      className="frosted fixed right-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 grid size-11 animate-toast place-items-center rounded-full text-label-2 transition-colors duration-150 outline-none hover:text-label focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <ArrowUp aria-hidden="true" className="size-5" strokeWidth={2} />
    </button>
  );
}
