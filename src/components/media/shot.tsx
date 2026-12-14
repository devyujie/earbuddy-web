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
import { isShotDecoded, warmBelowTheFold, warmShot } from "@/lib/shot-preload";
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

/** One light + dark pair of `<picture>` elements for a given screenshot page and language. */
function PicturePair({
  page,
  language,
  alt,
  sizes,
  width,
  height,
  hasDark,
  priority,
  eager = false,
  className,
  onActiveReady,
}: {
  page: ShotPage;
  language: ShotLanguage;
  alt: string;
  sizes: string;
  width: number;
  height: number;
  hasDark: boolean;
  priority: boolean;
  eager?: boolean;
  className?: string;
  onActiveReady?: () => void;
}) {
  const handleReady = useCallback(
    (appearance: ShotAppearance, img: HTMLImageElement) => {
      if (!onActiveReady) return;
      if (resolvedAppearance() !== appearance) return;
      if (typeof img.decode === "function") {
        void img.decode().then(onActiveReady, onActiveReady);
      } else {
        onActiveReady();
      }
    },
    [onActiveReady],
  );

  const attachRef = useCallback(
    (appearance: ShotAppearance) => (img: HTMLImageElement | null) => {
      if (!img || !onActiveReady) return;
      if (img.complete && img.naturalWidth > 0) handleReady(appearance, img);
    },
    [handleReady, onActiveReady],
  );

  const activeAppearance = eager && typeof window !== "undefined" ? resolvedAppearance() : null;

  return (
    <>
      {(["light", "dark"] as const).map((appearance) =>
        appearance === "dark" && !hasDark ? null : (
          <picture
            key={`${language}-${appearance}`}
            data-appearance={appearance}
            className={cn(
              appearance === "dark" ? "hidden dark:block" : "block dark:hidden",
              className,
            )}
          >
            <source
              type="image/avif"
              srcSet={shotSrcSet(page, language, appearance, "avif")}
              sizes={sizes}
            />
            <img
              ref={attachRef(appearance)}
              src={shotFallback(page, language, appearance)}
              srcSet={shotSrcSet(page, language, appearance, "webp")}
              sizes={sizes}
              width={width}
              height={height}
              alt={alt}
              loading={eager && appearance === activeAppearance ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : undefined}
              decoding={priority ? "sync" : "async"}
              onLoad={(event) => handleReady(appearance, event.currentTarget)}
              onError={() => {
                if (resolvedAppearance() === appearance) onActiveReady?.();
              }}
              className="block h-auto w-full"
            />
          </picture>
        ),
      )}
    </>
  );
}

/**
 * A screenshot of the app, in the language of this page and in the page's appearance.
 *
 * - Theme-matched LQIP (tiny inline WebP data URI) + theme-matched tint are painted at byte 0 via CSS
 *   variables so neither light nor dark mode ever flashes a gray or white box.
 * - The opening screen's shot is preloaded in `<head>` for the exact active theme before `<body>` parses,
 *   while both themes stay in the markup for zero-JS theme fidelity.
 * - On in-place language switches, if the target language's shot is not yet decoded in memory, the previous
 *   painted image stays visible underneath until the new image finishes decoding, preventing any blank flash.
 */
export function Shot({ page, alt, sizes, className, priority = false }: ShotProps) {
  const { locale } = useI18n();
  const language: ShotLanguage = locale === "en" ? "en" : "zh";
  const light = shots.shots[shotId(page, language, "light")];
  const dark = shots.shots[shotId(page, language, "dark")];

  const [settledLanguage, setSettledLanguage] = useState<ShotLanguage>(language);
  const frameRef = useRef<HTMLDivElement>(null);

  // If the switched language's image is already decoded in memory (e.g. via hover/idle prefetch),
  // swap immediately in the same render without mounting an overlay buffer.
  const isTransitioning =
    settledLanguage !== language &&
    !(typeof window !== "undefined" && isShotDecoded(page, language, resolvedAppearance()));

  if (settledLanguage !== language && !isTransitioning) {
    setSettledLanguage(language);
  }

  // Pre-warm below-the-fold shots before the visitor scrolls to them.
  useEffect(() => {
    if (priority) return;
    const node = frameRef.current;
    if (!node) return;
    return observeWarm(node, () => {
      void warmShot(page, language, resolvedAppearance());
    });
  }, [page, language, priority]);

  const onHeroReady = useCallback(() => {
    if (!priority) return;
    const appearance = resolvedAppearance();
    const run = () => warmBelowTheFold(language, appearance);
    if (typeof requestIdleCallback === "function") {
      requestIdleCallback(run, { timeout: 1500 });
    } else {
      setTimeout(run, 150);
    }
  }, [priority, language]);

  const onIncomingReady = useCallback(() => {
    setSettledLanguage(language);
  }, [language]);

  if (!light) return null;

  const darkEntry = dark ?? light;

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
      <PicturePair
        page={page}
        language={isTransitioning ? settledLanguage : language}
        alt={alt}
        sizes={sizes}
        width={light.width}
        height={light.height}
        hasDark={Boolean(dark)}
        priority={priority}
        onActiveReady={priority && !isTransitioning ? onHeroReady : undefined}
      />

      {isTransitioning && (
        <PicturePair
          page={page}
          language={language}
          alt={alt}
          sizes={sizes}
          width={light.width}
          height={light.height}
          hasDark={Boolean(dark)}
          priority={priority}
          eager
          className="pointer-events-none absolute inset-0 opacity-0"
          onActiveReady={onIncomingReady}
        />
      )}
    </div>
  );
}
