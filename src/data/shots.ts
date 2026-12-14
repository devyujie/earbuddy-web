import manifest from "./shots.json";

/** One encoded size of a screenshot, in bytes. */
export interface ShotSize {
  avif: number;
  webp: number;
}

export interface Shot {
  /** The picture's own size, so its box is right before it has arrived. */
  width: number;
  height: number;
  /** The colour the picture averages, painted where it goes until it has arrived. */
  tint: string;
  /** By width in CSS pixels. */
  files: Record<string, ShotSize | undefined>;
}

/** Written by scripts/optimize-images.mjs. */
export interface ShotManifest {
  /** Where the screenshots were taken from: the app repository, and the branch read. */
  source: string;
  /** Each source picture's digest, the way git keeps it: how a later run tells whether it has changed. */
  sources: Record<string, string>;
  widths: number[];
  /** By `{page}-{zh|en}-{light|dark}`. */
  shots: Record<string, Shot | undefined>;
}

export const shots = manifest as unknown as ShotManifest;
