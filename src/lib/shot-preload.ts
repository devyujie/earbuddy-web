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

/** Tracks URLs already preloaded and decoded so we never duplicate work. */
const warmed = new Set<string>();
const decoded = new Set<string>();

/**
 * Preloads and decodes one screenshot in the browser's image cache at the optimal width.
 * Uses AVIF (widely available in all target browsers) with `img.decode()` so swapping to it is 0ms.
 */
export function warmShot(
  page: ShotPage,
  language: ShotLanguage,
  appearance: ShotAppearance,
  { force = false }: { force?: boolean } = {},
): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (!force && !shouldPrefetch()) return Promise.resolve();

  const width = pickWidth(estimatedCssWidth(page));
  const id = `${page}-${language}-${appearance}`;
  const entry = shots.shots[id];
  if (!entry) return Promise.resolve();

  const version = entry.hash ? `?v=${entry.hash}` : "";
  const url = `/shots/${id}-${width}.avif${version}`;
  if (decoded.has(url)) return Promise.resolve();
  if (warmed.has(url)) return Promise.resolve();
  warmed.add(url);

  return new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    const done = () => {
      decoded.add(url);
      resolve();
    };
    if (typeof img.decode === "function") {
      img.decode().then(done, () => {
        // Fallback to WebP if AVIF decode fails in an unusual browser.
        const fallback = new Image();
        fallback.addEventListener("load", done, { once: true });
        fallback.addEventListener("error", () => resolve(), { once: true });
        fallback.src = shotFallback(page, language, appearance);
      });
    } else {
      img.addEventListener("load", done, { once: true });
      img.addEventListener("error", () => resolve(), { once: true });
    }
  });
}

/** Returns true if a shot is likely already decoded in memory for the current viewport. */
export function isShotDecoded(
  page: ShotPage,
  language: ShotLanguage,
  appearance: ShotAppearance,
): boolean {
  if (typeof window === "undefined") return false;
  const width = pickWidth(estimatedCssWidth(page));
  const id = `${page}-${language}-${appearance}`;
  const entry = shots.shots[id];
  if (!entry) return false;
  const version = entry.hash ? `?v=${entry.hash}` : "";
  return decoded.has(`/shots/${id}-${width}.avif${version}`);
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
  void warmShot("home", language, next);
  void warmShot("devices", language, next);
  void warmShot("settings", language, next);
}

/** Pre-warms the other language's shots in the active appearance for instant language switches. */
export function warmOtherLanguage(currentLanguage: ShotLanguage, appearance: ShotAppearance): void {
  if (!shouldPrefetch()) return;
  const next: ShotLanguage = currentLanguage === "en" ? "zh" : "en";
  void warmShot("home", next, appearance);
  void warmShot("devices", next, appearance);
  void warmShot("settings", next, appearance);
}

/** Exposes shotSrcSet for components that need direct access. */
export { shotSrcSet };
