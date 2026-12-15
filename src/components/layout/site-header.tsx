import { useEffect, useRef, useState } from "react";

import { BrandMark } from "@/components/icons/brand-mark";
import { GitHubIcon } from "@/components/icons/github-icon";
import { LanguageSwitch } from "@/components/layout/language-switch";
import { ICON_BUTTON, ThemeToggle } from "@/components/layout/theme-toggle";
import { SITE } from "@/data/site";
import { localePath, useI18n } from "@/i18n";
import { useAtHome } from "@/lib/use-address";
import { cn } from "@/lib/utils";

/**
 * The bar above everything.
 *
 * Uses a tiny top sentinel with IntersectionObserver instead of a per-pixel scroll listener so the header
 * transitions to frosted glass with zero main-thread scroll overhead.
 */
export function SiteHeader() {
  const { locale, t } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const sentinelRef = useRef<HTMLSpanElement>(null);
  const home = localePath(locale);
  const atHome = useAtHome();

  useEffect(() => {
    // Modern browsers (Chrome/Edge 115+, Safari 26+) drive `.site-header` via CSS `scroll(root)`
    // at byte 0 with zero JS or React re-renders; only register the observer as a fallback.
    if (typeof CSS !== "undefined" && CSS.supports("animation-timeline", "scroll()")) return;
    const sentinel = sentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === "undefined") {
      const update = () => setScrolled(window.scrollY > 8);
      update();
      window.addEventListener("scroll", update, { passive: true });
      return () => window.removeEventListener("scroll", update);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setScrolled(!entry.isIntersecting);
      },
      { threshold: 0 },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <span
        ref={sentinelRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-2 w-px"
      />
      <header className={cn("site-header fixed inset-x-0 top-0 z-50", scrolled && "frosted")}>
        <div className="container-page flex h-14 items-center justify-between gap-3">
          <a
            href={home}
            data-place={atHome ? "top" : undefined}
            aria-current={atHome ? "page" : undefined}
            className="flex shrink-0 items-center gap-2 rounded-full py-2 pr-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <BrandMark size={28} />
            {/* On the narrowest phones the mark stands alone, as room runs out. */}
            <span className="text-[17px] font-semibold tracking-[-0.01em] max-[379px]:sr-only">
              {SITE.name}
            </span>
          </a>

          <div className="flex shrink-0 items-center gap-0.5">
            <LanguageSwitch />
            <a
              href={SITE.app.page}
              target="_blank"
              rel="noopener noreferrer"
              className={ICON_BUTTON}
            >
              <GitHubIcon />
              <span className="sr-only">{`${SITE.name} GitHub · ${t("a11y.githubWindow")}`}</span>
            </a>
            <ThemeToggle className={ICON_BUTTON} />
          </div>
        </div>
      </header>
    </>
  );
}
