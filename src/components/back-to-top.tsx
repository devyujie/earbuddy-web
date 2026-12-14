import { ArrowUp } from "lucide-react";
import { useSyncExternalStore } from "react";

import { useI18n } from "@/i18n";
import { REDUCED_MOTION } from "@/lib/use-media-query";

/** Whether the page is scrolled past its opening screen, read from the page as it is each time it moves. */
function usePastOpening() {
  return useSyncExternalStore(
    (changed) => {
      window.addEventListener("scroll", changed, { passive: true });
      window.addEventListener("resize", changed, { passive: true });
      return () => {
        window.removeEventListener("scroll", changed);
        window.removeEventListener("resize", changed);
      };
    },
    () => window.scrollY > window.innerHeight,
    () => false,
  );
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
