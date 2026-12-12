import { create } from "zustand";

import { releaseSummary, type Asset, type LatestRelease } from "@/data/latest";

const CACHE = "eb-release-check";
const HOUR = 60 * 60 * 1000;
const INSTALLER = /^EarBuddy-Setup-[\w.+-]+\.exe$/i;
const PORTABLE = /^EarBuddy-[\w.+-]+-win-portable\.zip$/i;

interface GitHubAsset {
  name: string;
  size: number;
  browser_download_url: string;
}
interface GitHubRelease {
  tag_name: string;
  name: string | null;
  published_at: string | null;
  html_url: string;
  assets: GitHubAsset[];
}

function pick(assets: GitHubAsset[], pattern: RegExp): Asset | null {
  const asset = assets.find((candidate) => pattern.test(candidate.name));
  return asset ? { name: asset.name, url: asset.browser_download_url, size: asset.size } : null;
}

/** The release GitHub names, if it is newer than the one this page was built from. */
function newerThanBuild(release: GitHubRelease): LatestRelease | null {
  const installer = pick(release.assets, INSTALLER);
  if (!installer) return null;
  const published = Date.parse(release.published_at ?? "");
  const known = Date.parse(releaseSummary.latest.publishedAt ?? "");
  if (!Number.isFinite(published) || published <= known) return null;
  return {
    version: release.tag_name.replace(/^[vV]/, ""),
    tag: release.tag_name,
    title: release.name || release.tag_name,
    date: (release.published_at ?? "").slice(0, 10),
    publishedAt: release.published_at,
    url: release.html_url,
    installer,
    portable: pick(release.assets, PORTABLE),
  };
}

interface Connection {
  saveData?: boolean;
  effectiveType?: string;
}

interface ReleaseState {
  /** The release the download buttons point at: the one the page was built from, unless a newer is found. */
  latest: LatestRelease;
  /** True once a newer one has been found. */
  newer: boolean;
  /**
   * Asks GitHub, once the page has settled, whether a release has been published since the page was built,
   * and moves the download to it if so. The changelog still comes from the scheduled sync. The answer is
   * kept for an hour, and the check is foregone on a metered or slow connection.
   */
  check: () => Promise<void>;
}

export const useRelease = create<ReleaseState>((set) => ({
  latest: releaseSummary.latest,
  newer: false,
  check: async () => {
    if (typeof fetch !== "function") return;
    const connection = (navigator as Navigator & { connection?: Connection }).connection;
    if (connection?.saveData || /^(slow-2g|2g)$/.test(connection?.effectiveType ?? "")) return;

    let cached: { etag?: string; checkedAt?: number } = {};
    try {
      cached = JSON.parse(localStorage.getItem(CACHE) ?? "{}") ?? {};
    } catch {
      cached = {};
    }
    if (Date.now() - (cached.checkedAt ?? 0) < HOUR) return;

    const { owner, repo } = releaseSummary.source;
    try {
      const response = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/releases/latest`,
        {
          headers: {
            Accept: "application/vnd.github+json",
            ...(cached.etag ? { "If-None-Match": cached.etag } : {}),
          },
          signal: AbortSignal.timeout(6000),
        },
      );
      const etag = response.headers.get("ETag") ?? undefined;
      if (response.ok) {
        const latest = newerThanBuild((await response.json()) as GitHubRelease);
        if (latest) set({ latest, newer: true });
      }
      try {
        localStorage.setItem(CACHE, JSON.stringify({ etag, checkedAt: Date.now() }));
      } catch {
        // Without storage, the check simply runs again on the next visit.
      }
    } catch {
      // GitHub may be slow or out of reach. What the page was built with stands.
    }
  },
}));
