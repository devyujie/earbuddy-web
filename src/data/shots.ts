import { shotsRuntime, type RuntimeShot } from "virtual:shots-runtime";

export type Shot = RuntimeShot;
export type ShotPage = "home" | "devices" | "settings";
export type ShotLanguage = "zh" | "en";
export type ShotAppearance = "light" | "dark";

export const shots = shotsRuntime;

/** The canonical id of a screenshot in the manifest. */
export const shotId = (
  page: ShotPage,
  language: ShotLanguage,
  appearance: ShotAppearance,
): string => `${page}-${language}-${appearance}`;

/** Versioned URL for a screenshot so CDN and browser caches can stay immutable across syncs. */
export function shotUrl(
  page: ShotPage,
  language: ShotLanguage,
  appearance: ShotAppearance,
  width: number,
  format: "avif" | "webp",
): string {
  const entry = shots.shots[shotId(page, language, appearance)];
  const version = entry?.hash ? `?v=${entry.hash}` : "";
  return `/shots/${page}-${language}-${appearance}-${width}.${format}${version}`;
}

/** Responsive `srcSet` string for one screenshot and format. */
export function shotSrcSet(
  page: ShotPage,
  language: ShotLanguage,
  appearance: ShotAppearance,
  format: "avif" | "webp",
): string {
  return shots.widths
    .map((width) => `${shotUrl(page, language, appearance, width, format)} ${width}w`)
    .join(", ");
}

/** Fallback URL for older browsers or plain `src`. */
export function shotFallback(
  page: ShotPage,
  language: ShotLanguage,
  appearance: ShotAppearance,
): string {
  return shotUrl(page, language, appearance, shots.widths.at(-1) ?? 1300, "webp");
}
