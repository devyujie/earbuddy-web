import feed from "./releases.json";

/** One file a release offers for download. */
export interface Asset {
  name: string;
  url: string;
  size: number;
}

/**
 * A group of changelog entries under one heading, such as "New Features". `items` is the Markdown as the app
 * wrote it and `html` the same as the site shows it, rendered when the notes were pulled
 * (scripts/render-notes.mjs).
 */
export interface NoteGroup {
  title: string | null;
  kind: "features" | "improvements" | "fixes" | "chores" | "other" | string;
  items: string[];
  html: string;
}

export interface Notes {
  intro: string | null;
  /** The introduction as HTML; null where there is none or it could not be rendered. */
  introHtml: string | null;
  groups: NoteGroup[];
}

export interface Release {
  version: string;
  tag: string;
  title: string;
  /** The day the changelog gives the version, as `YYYY-MM-DD`. */
  date: string;
  publishedAt: string | null;
  prerelease: boolean;
  url: string;
  /** The changelog as it stood at this version. */
  notesUrl: string;
  compare: string | null;
  installer: Asset | null;
  portable: Asset | null;
  /** By language: `zh`, `en`, or `und` when the version was written in a language it does not name. */
  notes: Record<string, Notes> | null;
}

export interface ReleaseFeed {
  source: { owner: string; repo: string; branch: string; file: string };
  app: { page: string; releases: string; issues: string };
  latest: Pick<
    Release,
    "version" | "tag" | "title" | "date" | "publishedAt" | "url" | "installer" | "portable"
  >;
  releases: Release[];
  /** When this file last changed. Written by scripts/sync-releases.mjs. */
  updatedAt?: string;
}

/**
 * A snapshot of the app's releases, written by `scripts/sync-releases.mjs` and refreshed by
 * `.github/workflows/sync-releases.yml`. It is part of the bundle so that no visitor waits on GitHub.
 */
export const releaseFeed = feed as unknown as ReleaseFeed;

/** The order the four kinds of change are always shown in. */
export const NOTE_KIND_ORDER = ["features", "improvements", "fixes", "chores", "other"] as const;
