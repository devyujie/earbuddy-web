import summary from "./latest.json";

export interface Asset {
  name: string;
  url: string;
  size: number;
}

export interface LatestRelease {
  version: string;
  tag: string;
  title: string;
  /** The day it was released, as `YYYY-MM-DD`. */
  date: string | null;
  publishedAt: string | null;
  url: string;
  installer: Asset | null;
  portable: Asset | null;
}

/**
 * The newest release, and where the app lives. This is the whole of the release data that a browser is given
 * (under a kilobyte): the page needs no more than the download to point at. Every release's notes stay out of
 * it, in releases.json, and are read only while the site is built.
 */
export const releaseSummary = summary as unknown as {
  source: { owner: string; repo: string; branch: string; file: string };
  app: { page: string; releases: string; issues: string };
  latest: LatestRelease;
};
