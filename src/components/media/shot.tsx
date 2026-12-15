import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

import {
  shotFallback,
  shotId,
  shotSrcSet,
  shots,
  type ShotAppearance,
  type ShotLanguage,
  type ShotPage,
} from "@/data/shots";
import { useI18n } from "@/i18n";
import { isShotDecoded, markShotDecoded, warmBelowTheFold, warmShot } from "@/lib/shot-preload";
import { cn } from "@/lib/utils";
import { resolvedAppearance } from "@/stores/preferences";

export type { ShotPage };

interface ShotProps {
  page: ShotPage;
  alt: string;
  /** How wide the picture is shown, for the browser to choose one of its widths. */
  sizes: string;
  className?: string;
  /** For the one on the opening screen: asked for ahead of everything else that is still to come. */
  priority?: boolean;
}

/**
 * Shared IntersectionObserver that pre-warms below-the-fold screenshots well before they scroll into view
 * (1200px margin), so they are already downloaded and decoded when the visitor reaches them.
 */
const pendingWarm = new WeakMap<Element, () => void>();
let warmObserver: IntersectionObserver | null = null;

function observeWarm(element: Element, onApproach: () => void): () => void {
  if (typeof IntersectionObserver === "undefined") return () => {};
  warmObserver ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const run = pendingWarm.get(entry.target);
        if (run) {
          pendingWarm.delete(entry.target);
          warmObserver?.unobserve(entry.target);
          run();
        }
      }
    },
    { rootMargin: "1200px 0px" },
  );
  pendingWarm.set(element, onApproach);
  warmObserver.observe(element);
  return () => {
    pendingWarm.delete(element);
    warmObserver?.unobserve(element);
  };
}

/**
 * A screenshot of the app, in the language of this page and in the page's appearance.
 *
 * - Theme-matched LQIP (tiny inline WebP data URI) + theme-matched tint are painted at byte 0 via CSS
 *   variables so neither light nor dark mode ever flashes a gray or white box.
 * - The opening screen's shot is preloaded in `<head>` for the exact active theme before `<body>` parses,
 *   while both themes stay in the markup for zero-JS theme fidelity.
 * - On in-place language switches, always keeps a single `<picture>` pair mounted (never doubling DOM or
 *   spawning concurrent AVIF decode storms): if the target shot is already decoded in cache it swaps in 0ms;
 *   otherwise the previous painted shot stays visible while `warmShot` decodes the target in the bounded queue.
 */
export function Shot({ page, alt, sizes, className, priority = false }: ShotProps) {
  const { locale } = useI18n();
  const language: ShotLanguage = locale === "en" ? "en" : "zh";

  const [settledLanguage, setSettledLanguage] = useState<ShotLanguage>(language);
  const frameRef = useRef<HTMLDivElement>(null);
  const lightImgRef = useRef<HTMLImageElement>(null);
  const darkImgRef = useRef<HTMLImageElement>(null);
  const warmedHeroRef = useRef<ShotLanguage | null>(null);

  // If the target language is already decoded in memory (via hover/idle prefetch or earlier display),
  // render it immediately in the same commit with zero extra DOM nodes or decode calls.
  const readyInCache =
    settledLanguage === language ||
    (typeof window !== "undefined" && isShotDecoded(page, language, resolvedAppearance()));
  const shownLanguage: ShotLanguage = readyInCache ? language : settledLanguage;

  // When switching to a language whose shot is not yet in the decoded cache, decode it off-screen via
  // the bounded `warmShot` queue while keeping the previous language's shot painted underneath.
  useEffect(() => {
    if (settledLanguage === language) return;
    if (readyInCache) {
      const frame = requestAnimationFrame(() => setSettledLanguage(language));
      return () => cancelAnimationFrame(frame);
    }
    let cancelled = false;
    void warmShot(page, language, resolvedAppearance(), {
      force: true,
      highPriority: priority,
    }).then(() => {
      if (!cancelled) setSettledLanguage(language);
    });
    return () => {
      cancelled = true;
    };
  }, [page, language, priority, settledLanguage, readyInCache]);

  const notifyHeroReady = useCallback(
    (lang: ShotLanguage) => {
      if (!priority || warmedHeroRef.current === lang) return;
      warmedHeroRef.current = lang;
      const appearance = resolvedAppearance();
      const run = () => warmBelowTheFold(lang, appearance);
      if (typeof requestIdleCallback === "function") {
        requestIdleCallback(run, { timeout: 1500 });
      } else {
        setTimeout(run, 150);
      }
    },
    [priority],
  );

  // Record already-loaded SSR images on mount / language commit so switching back to the initial
  // language is recognized as already decoded with 0 redundant `img.decode()` calls.
  useEffect(() => {
    const activeAppearance = resolvedAppearance();
    const img = activeAppearance === "dark" ? darkImgRef.current : lightImgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      markShotDecoded(page, shownLanguage, activeAppearance);
      if (priority) notifyHeroReady(shownLanguage);
    }
  }, [page, shownLanguage, priority, notifyHeroReady]);

  // Pre-warm below-the-fold shots before the visitor scrolls to them.
  useEffect(() => {
    if (priority) return;
    const node = frameRef.current;
    if (!node) return;
    return observeWarm(node, () => {
      void warmShot(page, language, resolvedAppearance());
    });
  }, [page, language, priority]);

  const light = shots.shots[shotId(page, shownLanguage, "light")];
  const dark = shots.shots[shotId(page, shownLanguage, "dark")];
  if (!light) return null;

  const darkEntry = dark ?? light;

  const handleLoad = (appearance: ShotAppearance) => {
    markShotDecoded(page, shownLanguage, appearance);
    if (priority && resolvedAppearance() === appearance) {
      notifyHeroReady(shownLanguage);
    }
  };

  return (
    <div
      ref={frameRef}
      data-hero-shot={priority ? "" : undefined}
      className={cn(
        "shot-frame relative overflow-hidden rounded-[0.625rem] sm:rounded-[0.75rem]",
        className,
      )}
      style={
        {
          aspectRatio: `${light.width} / ${light.height}`,
          "--shot-tint-light": light.tint,
          "--shot-tint-dark": darkEntry.tint,
          "--shot-lqip-light": light.lqip ? `url("${light.lqip}")` : "none",
          "--shot-lqip-dark": darkEntry.lqip ? `url("${darkEntry.lqip}")` : "none",
        } as CSSProperties
      }
    >
      {(["light", "dark"] as const).map((appearance) =>
        appearance === "dark" && !dark ? null : (
          <picture
            key={appearance}
            data-appearance={appearance}
            className={appearance === "dark" ? "hidden dark:block" : "block dark:hidden"}
          >
            <source
              type="image/avif"
              srcSet={shotSrcSet(page, shownLanguage, appearance, "avif")}
              sizes={sizes}
            />
            <img
              ref={appearance === "dark" ? darkImgRef : lightImgRef}
              src={shotFallback(page, shownLanguage, appearance)}
              srcSet={shotSrcSet(page, shownLanguage, appearance, "webp")}
              sizes={sizes}
              width={light.width}
              height={light.height}
              alt={alt}
              loading="lazy"
              fetchPriority={priority ? "high" : undefined}
              decoding="async"
              onLoad={() => handleLoad(appearance)}
              className="block h-auto w-full"
            />
          </picture>
        ),
      )}
    </div>
  );
}
