import type { Locale } from "@/i18n";

/** The order the four kinds of change are always shown in. */
export const NOTE_KIND_ORDER = ["features", "improvements", "fixes", "chores", "other"] as const;

export interface ChangelogGroup {
  title: string | null;
  kind: "features" | "improvements" | "fixes" | "chores" | "other" | string;
  /** Number of entries in this group (used to verify HTML list splitting without shipping raw Markdown). */
  count: number;
  /** Pre-rendered HTML list produced by scripts/render-notes.mjs. */
  html: string;
  /** Raw items are only present as a fallback when pre-rendered HTML is absent. */
  items?: string[];
}

export interface ChangelogNotes {
  intro: string | null;
  introHtml: string | null;
  groups: ChangelogGroup[];
}

/** A version's notes, and where they were written. `own` is whether they are the reader's own language. */
export interface FoundNotes {
  notes: ChangelogNotes;
  own: boolean;
  writtenIn: Locale;
}

export interface LatestChangelogRelease {
  version: string;
  tag: string;
  title: string;
  date: string;
  prerelease: boolean;
  url: string;
}

/**
 * Slim per-language snapshot of the newest release's changelog (~4 KB instead of the 113 KB full feed).
 * Built at dev/build time by the virtual module plugin in vite.config.ts from src/data/releases.json.
 */
export interface LatestChangelog {
  updatedAt?: string;
  hasEarlier: boolean;
  changelogUrl: string;
  release: LatestChangelogRelease | null;
  found: FoundNotes | null;
}

const cache = new Map<Locale, LatestChangelog>();

export function seedChangelog(locale: Locale, data: LatestChangelog): void {
  cache.set(locale, data);
}

export function getCachedChangelog(locale: Locale): LatestChangelog | undefined {
  return cache.get(locale);
}

export async function loadChangelog(locale: Locale): Promise<LatestChangelog> {
  const existing = cache.get(locale);
  if (existing) return existing;
  const loaded =
    locale === "en"
      ? (await import("virtual:latest-changelog/en")).latestChangelog
      : (await import("virtual:latest-changelog/zh-CN")).latestChangelog;
  cache.set(locale, loaded);
  return loaded;
}
