import {
  shotFallback,
  shotSrcSet,
  shots,
  type ShotAppearance,
  type ShotLanguage,
  type ShotPage,
} from "@/data/shots";

/** Standard sizes used by the hero and screens section for each shot page. */
export const HERO_SHOT_SIZES = "(min-width: 68rem) 63rem, 91vw";
export const CARD_SHOT_SIZES = "(min-width: 64rem) 27rem, (min-width: 40rem) 82vw, 92vw";

interface NetworkInformation {
  saveData?: boolean;
  effectiveType?: string;
}

/** True when the visitor has not asked to save data and is not on a very slow connection. */
export function shouldPrefetch(): boolean {
  if (typeof window === "undefined") return false;
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  if (connection?.saveData) return false;
  if (/^(slow-2g|2g)$/.test(connection?.effectiveType ?? "")) return false;
  return true;
}

/** Picks the smallest encoded width that covers `cssWidth * dpr`. */
function pickWidth(cssWidth: number): number {
  const needed = cssWidth * Math.min(window.devicePixelRatio || 1, 2);
  for (const width of shots.widths) {
    if (width >= needed) return width;
  }
  return shots.widths.at(-1) ?? 1300;
}

/** Estimates the CSS width of a shot page from the current viewport. */
function estimatedCssWidth(page: ShotPage): number {
  const vw = window.innerWidth;
  if (page === "home") return vw >= 1088 ? 1008 : vw * 0.91;
  if (vw >= 1024) return 432;
  if (vw >= 640) return vw * 0.82;
  return vw * 0.92;
}

/** Resolves the cache key URL for one shot at the current viewport's target width. */
function shotKeyUrl(
  page: ShotPage,
  language: ShotLanguage,
  appearance: ShotAppearance,
): string | null {
  if (typeof window === "undefined") return null;
  const width = pickWidth(estimatedCssWidth(page));
  const id = `${page}-${language}-${appearance}`;
  const entry = shots.shots[id];
  if (!entry) return null;
  const version = entry.hash ? `?v=${entry.hash}` : "";
  return `/shots/${id}-${width}.avif${version}`;
}

/** Tracks shots already decoded in memory and deduplicates in-flight preloads. */
const decoded = new Set<string>();
const inFlight = new Map<string, Promise<void>>();

/**
 * Caps concurrent off-screen AVIF decode jobs so rapid language or theme switches never flood
 * Chromium's libavif/Skia image decoder pool (a known STATUS_BREAKPOINT trigger on Windows).
 */
const MAX_CONCURRENT_DECODES = 2;
let activeDecodes = 0;
const queue: Array<() => void> = [];

function scheduleDecode(task: () => Promise<void>, highPriority: boolean): Promise<void> {
  return new Promise<void>((resolve) => {
    const run = () => {
      activeDecodes += 1;
      void task().finally(() => {
        activeDecodes -= 1;
        resolve();
        const next = queue.shift();
        if (next) next();
      });
    };
    if (activeDecodes < MAX_CONCURRENT_DECODES) {
      run();
    } else if (highPriority) {
      queue.unshift(run);
    } else {
      queue.push(run);
    }
  });
}

/**
 * Records that a shot rendered in the DOM has already loaded and decoded so switching away and back
 * to the initial language swaps in 0ms without redundant `img.decode()` calls.
 */
export function markShotDecoded(
  page: ShotPage,
  language: ShotLanguage,
  appearance: ShotAppearance,
): void {
  const url = shotKeyUrl(page, language, appearance);
  if (url) decoded.add(url);
}

/**
 * Preloads and decodes one screenshot in the browser's image cache at the optimal width,
 * bounded by the concurrency queue so image decodes never spike memory or crash the renderer.
 */
export function warmShot(
  page: ShotPage,
  language: ShotLanguage,
  appearance: ShotAppearance,
  { force = false, highPriority = false }: { force?: boolean; highPriority?: boolean } = {},
): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (!force && !shouldPrefetch()) return Promise.resolve();

  const url = shotKeyUrl(page, language, appearance);
  if (!url) return Promise.resolve();
  if (decoded.has(url)) return Promise.resolve();

  const existing = inFlight.get(url);
  if (existing) return existing;

  const work = scheduleDecode(
    () =>
      new Promise<void>((resolve) => {
        let img: HTMLImageElement | null = new Image();
        img.decoding = "async";
        const finish = (ok: boolean) => {
          if (ok) decoded.add(url);
          img = null;
          resolve();
        };
        img.src = url;
        if (typeof img.decode === "function") {
          img.decode().then(
            () => finish(true),
            () => {
              let fallback: HTMLImageElement | null = new Image();
              fallback.decoding = "async";
              fallback.addEventListener(
                "load",
                () => {
                  fallback = null;
                  finish(true);
                },
                { once: true },
              );
              fallback.addEventListener(
                "error",
                () => {
                  fallback = null;
                  finish(false);
                },
                { once: true },
              );
              fallback.src = shotFallback(page, language, appearance);
            },
          );
        } else {
          img.addEventListener("load", () => finish(true), { once: true });
          img.addEventListener("error", () => finish(false), { once: true });
        }
      }),
    highPriority || page === "home",
  ).finally(() => {
    inFlight.delete(url);
  });

  inFlight.set(url, work);
  return work;
}

/** Returns true if a shot is already decoded in memory for the current viewport. */
export function isShotDecoded(
  page: ShotPage,
  language: ShotLanguage,
  appearance: ShotAppearance,
): boolean {
  const url = shotKeyUrl(page, language, appearance);
  return url ? decoded.has(url) : false;
}

/** Pre-warms all below-the-fold shots for the active language and appearance. */
export function warmBelowTheFold(language: ShotLanguage, appearance: ShotAppearance): void {
  if (!shouldPrefetch()) return;
  void warmShot("devices", language, appearance);
  void warmShot("settings", language, appearance);
}

/** Pre-warms the opposite appearance's shots so theme transitions never flash an unloaded frame. */
export function warmOppositeAppearance(
  language: ShotLanguage,
  currentAppearance: ShotAppearance,
): void {
  if (!shouldPrefetch()) return;
  const next: ShotAppearance = currentAppearance === "dark" ? "light" : "dark";
  void warmShot("home", language, next, { highPriority: true });
  void warmShot("devices", language, next);
  void warmShot("settings", language, next);
}

/** Pre-warms the other language's shots in the active appearance for instant language switches. */
export function warmOtherLanguage(currentLanguage: ShotLanguage, appearance: ShotAppearance): void {
  if (!shouldPrefetch()) return;
  const next: ShotLanguage = currentLanguage === "en" ? "zh" : "en";
  void warmShot("home", next, appearance, { highPriority: true });
  void warmShot("devices", next, appearance);
  void warmShot("settings", next, appearance);
}

/** Exposes shotSrcSet for components that need direct access. */
export { shotSrcSet };
